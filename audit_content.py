"""Audit the standalone WordLink course against its editorial plan and CEFR-J."""
import argparse
import csv
import re
from collections import Counter, defaultdict
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent
CONTENT = ROOT / "content"
LIMITS = {"A1": (40, 65, 3, 4), "A2": (70, 100, 4, 5),
          "B1": (100, 140, 5, 7), "B2": (130, 180, 5, 8)}
REVIEW_LIMITS = {"A1": (2, 3), "A2": (3, 5), "B1": (5, 7), "B2": (6, 10)}


def read_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as source:
        return list(csv.DictReader(source))


def require(ok, message):
    if not ok:
        raise ValueError(message)


def registry(cefr=None):
    levels = {}
    if cefr:
        for row in read_rows(Path(cefr)):
            for word in row["headword"].split("/"):
                levels[word, row["pos"]] = row["CEFR"]
    plan = {}
    for row in read_rows(CONTENT / "lessons.csv"):
        key = row["level"], int(row["lesson"])
        require(key not in plan and key[0] in LIMITS and key[1] > 0, f"Bad lesson: {key}")
        require(row["title"] and row["topic"] and row["status"] in ("ready", "planned"), key)
        plan[key] = {**row, "words": {}}
    seen = {}
    for row in read_rows(CONTENT / "vocabulary.csv"):
        key = row["level"], int(row["lesson"])
        word, pos = row["word"], row["pos"]
        require(key in plan and word and word == word.lower().strip() and pos, row)
        require(word not in seen, f"Duplicate target {word}: {seen.get(word)} and {key}")
        if cefr:
            require(levels.get((word, pos)) == key[0], f"{key}: check {word} ({pos})")
        seen[word] = key
        plan[key]["words"][word] = pos
    for key, row in plan.items():
        require(len(row["words"]) == 10, f"{key}: expected 10 targets")
    return plan


def load_vocabulary():
    vocabulary = defaultdict(dict)
    for (level, _), item in registry().items():
        if item["status"] == "ready":
            vocabulary[level].update(item["words"])
    return dict(vocabulary)


def audit(courses, plan):
    ready = {key for key, row in plan.items() if row["status"] == "ready"}
    actual = {(level, n) for level, course in courses.items()
              for n in range(1, len(course["lessons"]) + 1)}
    require(ready == actual, f"Lesson mismatch: {ready ^ actual}")
    notes = []
    for level, course in courses.items():
        low, high, few, many = LIMITS[level]
        phrases = course["phraseTasks"]
        lessons = course["lessons"]
        require(len(course["storyQuestions"]) == len(lessons), level)
        require(set(phrases) == {row[0] for l in lessons for row in l["words"]}, level)
        previous = set()
        for n, lesson in enumerate(lessons, 1):
            label = f"{level} {n} {lesson['title']}"
            expected = plan[level, n]
            rows = lesson["words"]
            require(expected["title"] == lesson["title"] and lesson["quote"], label)
            require(list(expected["words"]) == [r[0] for r in rows], f"{label}: targets or order")
            for column in (0, 2, 3, 4):
                require(len({r[column] for r in rows}) == 10, f"{label}: duplicate column {column}")
            require(len({r[5]["combination"] for r in rows}) == 10, f"{label}: repeated combinations")
            require(all(en and ru for en, ru in lesson["story"]), label)
            story = " ".join(en for en, _ in lesson["story"]).lower()
            if "review" in lesson or "grammar" in lesson:
                review = lesson.get("review", [])
                minimum, maximum = REVIEW_LIMITS[level]
                require(minimum <= len(set(review)) == len(review) <= maximum, f"{label}: review count")
                for word in review:
                    require(word in previous and re.search(r"\b" + re.escape(word) + r"\b", story),
                            f"{label}: check review word {word}")
                grammar = lesson.get("grammar", [])
                require(len(grammar) == 2 and all(s.strip() for s in grammar), f"{label}: grammar note")
            previous.update(expected["words"])
            count = len(story.split())
            if not low <= count <= high:
                notes.append(f"{label}: {count} words (guide {low}–{high})")
            require(set(lesson.get("context", {})) <= set(expected["words"]), f"{label}: context")
            for word, synonym, ru, sentence, description, info in rows:
                item = f"{label}: {word}"
                require(synonym and ru and description and all(info.get(k) for k in (
                    "sound", "synonymSound", "sentenceRu", "descriptionRu", "meaning")), item)
                require(sentence.count("___") == info["combination"].count("___") == 1, item)
                pattern = r"\b" + re.escape(word) + r"\b"
                require(re.search(pattern, story), f"{item}: missing from story")
                prompt, *answers = phrases[word]
                require(prompt and answers, f"{item}: incomplete assembly")
                for answer in answers:
                    require(few <= len(answer.split("|")) <= many, f"{item}: phrase length")
                    require(re.search(pattern, answer.replace("|", " ").lower()), f"{item}: phrase")
            questions = course["storyQuestions"][n-1]
            require(len(questions) == 3 and all(q and len(set(opts)) == len(opts) == 3
                                                for q, *opts in questions), f"{label}: questions")
            require(len(lesson["dialogue"]) >= 3 and all(lesson["goodbye"]), label)
            for turn in lesson["dialogue"]:
                require(all(turn.get(k) for k in ("question", "prompt", "answer", "translation")), label)
                options = [turn["answer"], *turn["alternatives"]]
                require(len(set(options)) == len(options) >= 3, f"{label}: dialogue")
        checks = course["checkpoints"]
        require(len(checks) * 6 == len(lessons) and len({c["id"] for c in checks}) == len(checks), level)
        for i, check in enumerate(checks):
            tasks = check["tasks"]
            require(len(tasks) == 6, check["title"])
            for j, task in enumerate(tasks):
                key = level, i * 6 + j + 1
                require(task["word"] in plan[key]["words"], f"{key}: wrong checkpoint word")
                require(0 <= task["scene"] < len(check["scenes"]), check["title"])
                require(len(set(task.get("choices", []))) == 3 or
                        task.get("sentence", "").count("___") == 1, check["title"])
    return notes


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cefr", type=Path, help="Local CEFR-J Wordlist 1.5 CSV")
    parser.add_argument("--export", type=Path, help="Write a joined CSV of ready and planned vocabulary")
    args = parser.parse_args()
    plan = registry(args.cefr)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        page = browser.new_page(offline=True)
        page.route("https://wordlink.invalid/", lambda r: r.fulfill(
            path=ROOT / "WordLink.html", content_type="text/html"))
        page.goto("https://wordlink.invalid/")
        courses = page.evaluate("courses")
        browser.close()
    notes = audit(courses, plan)
    print("Lessons:", dict(Counter(item["status"] for item in plan.values())))
    print("Targets:", len(plan) * 10, "CEFR-J:", "checked" if args.cefr else "not supplied")
    for note in notes:
        print("Review:", note)
    if args.export:
        with args.export.open("w", encoding="utf-8-sig", newline="") as stream:
            out = csv.writer(stream)
            out.writerow(["Уровень", "Урок", "Статус", "Тема", "Ситуация", "Слово",
                          "Часть речи", "Перевод", "Произношение", "Пример", "Перевод примера"])
            for (level, n), row in plan.items():
                ready = row["status"] == "ready"
                for i, (word, pos) in enumerate(row["words"].items()):
                    data = [""] * 4
                    if ready:
                        _, _, ru, sentence, _, info = courses[level]["lessons"][n-1]["words"][i]
                        # The gap can also begin the second sentence of a prompt.
                        answer = word.capitalize() if re.search(r"[.!?] ___", sentence) else word
                        example = sentence.replace("___", answer)
                        data = [ru, info["sound"], example[0].upper() + example[1:], info["sentenceRu"]]
                    out.writerow([level, n, "Готов" if ready else "В плане", row["topic"],
                                  row["title"], word, pos, *data])


if __name__ == "__main__":
    main()
