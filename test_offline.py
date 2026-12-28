"""Run with python3 test_offline.py after build.py. Requires Playwright and Chromium."""
import csv
import sys
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright


# Verified against CEFR-J Wordlist 1.5, Yukio Tono, Tokyo University of Foreign
# Studies (© Tono Laboratory). Pass the CSV path to recheck this offline snapshot.
# https://github.com/openlanguageprofiles/olp-en-cefrj
B1 = {
    "noun": """platform carriage misunderstanding announcement apology destination
        identity terminal queue flavour ingredient option bakery discount forecast
        lightning shelter librarian sleeve proof cotton refund pattern decision
        reservation vacancy reception luggage departure""",
    "verb": """hesitate interrupt protect reclaim recognise attach grab confirm
        recommend charge fold promise slip fit exchange cancel request arrange""",
    "adjective": """embarrassed alike concerned bitter mild damp narrow thankful
        available plain reasonable""",
    "adverb": "accidentally overnight",
}


def verify_vocabulary(page):
    targets = [(word, pos) for pos, words in B1.items() for word in words.split()]
    if len(sys.argv) > 1:
        with open(sys.argv[1], encoding="utf-8-sig") as source:
            levels = {(word, row["pos"]): row["CEFR"] for row in csv.DictReader(source)
                      for word in row["headword"].split("/")}
        for pair in targets:
            assert levels[pair] == "B1", pair
    lessons = page.evaluate("lessonWords")
    taught = [row[0].casefold() for rows in lessons for row in rows]
    assert len(taught) == len(set(taught)) == 60
    assert set(taught) == {word for word, _ in targets}
    for rows in lessons + page.evaluate("phraseBlocks"):
        assert len(rows) == 10
        for word, synonym, ru, sentence, description, info in rows:
            assert all([word, synonym, ru, description, info["sound"], info["synonymSound"]])
            assert sentence.count("___") == info["combination"].count("___") == 1
    for rows in lessons:
        for column in (1, 2, 3, 4):
            assert len({row[column] for row in rows}) == 10


def verify_lesson(page, index):
    page.locator(f'[data-block="{index}"]').click()
    expect(page.locator("#wordList tbody th .sound")).to_have_count(10)
    expect(page.locator("#wordList tbody td .sound")).to_have_count(10)
    expect(page.locator("#learned")).to_be_hidden()
    expect(page.locator("#stepLabel")).to_have_text("Шаг 1 из 9 · 0%")
    if index == 0:
        page.reload()
        expect(page.locator("#stepLabel")).to_have_text("Шаг 1 из 9 · 0%")
    page.locator("#wordList th button").first.click()
    expect(page.locator(".sample-row")).to_be_visible()
    page.locator("#backToGame").click()
    words = page.evaluate("lessons[state.block].words")
    assert len({row[0] for row in words}) == 10

    size = 5 if index < 3 else 10
    if index == 3:
        page.locator('#roundSize [data-size="10"]').click()
    expect(page.locator('#roundSize [aria-pressed="true"]')).to_have_text(f"По {size} слов")
    for mode in ["pair", "combination", "sentence", "chain", "description"]:
        assert page.evaluate("state.mode") == mode
        seen = set()
        for n in range(10 // size):
            expect(page.locator("#roundLabel")).to_have_text(
                f"Раунд {n + 1} из 2" if size == 5 else "Один раунд"
            )
            ids = page.locator('.card[data-column="0"]').evaluate_all(
                "cards => cards.map(card => card.dataset.id)"
            )
            assert len(ids) == size and seen.isdisjoint(ids)
            seen.update(ids)
            if mode == "chain":
                expect(page.locator("#board .column")).to_have_count(2)
                expect(page.locator("#board .card[lang=ru]")).to_have_count(0)
                expect(page.locator("#board .card .sound")).to_have_count(2 * size)
            if mode in ("sentence", "description", "combination", "chain"):
                page.locator("#translations").click()
                expect(page.locator(".examples li")).to_have_count(size)
                page.locator("#dismiss").click()
            page.evaluate("""ids => {
              for (const id of ids) {
                for (const card of document.querySelectorAll('.card[data-id="' + id + '"]')) {
                  card.click();
                }
              }
            }""", ids)
            expect(page.locator("#count")).to_have_text(f"{(n + 1) * size} / 10")
        assert len(seen) == 10
        expect(page.locator("#lines path")).to_have_count(size)
        page.locator("#advance").click()

        if mode == "pair":
            expect(page.locator("#activityTitle")).to_have_text("История")
            highlighted = page.locator(".story-word").all_text_contents()
            assert {word.lower() for word in highlighted} == {row[0] for row in words}
            page.locator(".story-word").first.click()
            expect(page.locator(".story-meaning")).to_be_visible()
            page.locator("#translateStory").click()
            expect(page.locator(".story-russian").first).to_be_visible()
            questions = page.evaluate("storyQuestions[state.block]")
            assert len(questions) == 3
            for step, (question, answer, wrong, _) in enumerate(questions):
                if step == 1 and index == 0:
                    page.reload()
                expect(page.locator("#storyQuiz h3")).to_have_text(question)
                expect(page.locator("#storyContinue")).to_be_hidden()
                options = page.locator("#storyQuiz")
                if step == 0:
                    options.get_by_text(wrong, exact=True).click()
                    expect(page.locator("#storyContinue")).to_be_hidden()
                    expect(page.locator("#storyQuiz .miss")).to_have_count(1)
                options.get_by_text(answer, exact=True).click()
            page.locator("#storyContinue").click()
            expect(page.locator("#stepLabel")).to_have_text("Шаг 4 из 9 · 33%")

    expect(page.locator("#activityTitle")).to_have_text("Диалог")
    for i, turn in enumerate(page.evaluate("lessons[state.block].dialogue")):
        if i == 1:
            page.reload()
            expect(page.locator(".outgoing")).to_have_count(1)
        expect(page.locator(".incoming").last).to_have_text(turn["question"])
        if i == 0:
            page.get_by_text(turn["alternatives"][0], exact=True).click()
            expect(page.locator("#storyNext")).to_be_disabled()
            expect(page.locator(".outgoing")).to_have_count(0)
        page.get_by_text(turn["answer"], exact=True).click()
        page.locator("#storyNext").click()
    expect(page.locator("#conversation")).to_contain_text("Диалог завершён")
    expect(page.locator(".outgoing")).to_have_count(i + 1)
    expect(page.locator("#conversation")).to_contain_text(f"С первой попытки — {i} из {i + 1}")
    page.locator("#storyNext").click()

    # A missed word must reappear, even after reloading the document.
    page.locator("#recall .secondary").click()
    page.reload()
    answers = {row[2]: row[0] for row in words}
    gaps = {row[3]: row[0] for row in words}
    seen = set()
    for _ in range(10):
        label = page.locator("#recall label")
        prompt = label.inner_text()
        word = (gaps if label.get_attribute("lang") == "en" else answers).pop(prompt)
        assert word not in seen
        seen.add(word)
        page.locator("#answer").fill({"flavour": "flavor", "recognise": "recognize"}.get(word, word))
        page.locator("#answer").press("Enter")
        if len(seen) < 10:
            page.locator("#continueExam").click()
    assert len(answers) == len(gaps) == 5
    expect(page.locator("#taskHint")).to_be_hidden()
    expect(page.locator("#exam")).to_contain_text("9 из 10")
    if index == 0:
        page.locator("#reviewLesson").click()
        page.locator("#revision .secondary").click()
        page.locator("#reviewNext").click()
        prompt = page.locator("#revision label").inner_text()
        page.locator("#revisionInput").fill(next(row[0] for row in words if row[2] == prompt))
        page.locator("#revisionInput").press("Enter")
        page.locator("#reviewNext").click()
        expect(page.locator("#exam")).to_contain_text("9 из 10")
    expect(page.locator("#stepLabel")).to_have_text("Шаг 9 из 9 · 100%")
    page.locator("#openSheet").click()
    expect(page.locator("#sheet .complete")).to_have_count(9)
    page.locator('#sheet [data-stage="pair"]').click()
    expect(page.locator("#stepLabel")).to_have_text("Шаг 2 из 9 · 100%")
    page.locator("#allBlocks").click()
    expect(page.locator(".tile.learned .mark")).to_have_count(index + 1)
    expect(page.locator("button.mark")).to_have_count(0)
    expect(page.locator(f'[data-block="{index}"] .tile-progress')).to_have_text("100%")


def verify_switching(context, url, errors):
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_viewport_size({"width": 1150, "height": 900})
    page.goto(url + "#block-1")
    expect(page.locator('#introSize [aria-pressed="true"]')).to_have_text("По 10 слов")
    page.locator('#introSize [data-size="5"]').click()
    page.locator("#backToGame").click()
    expect(page.locator(".card")).to_have_count(10)
    page.locator("#fold").click()
    expect(page.locator("#stagePanel")).to_be_hidden()
    page.reload()
    expect(page.locator("#stagePanel")).to_be_hidden()
    page.locator("#fold").click()
    locked = page.locator('[data-stage="chain"]')
    expect(locked).to_have_attribute("aria-disabled", "true")
    locked.dispatch_event("click")
    expect(page.locator("#lockHint")).to_contain_text("Предложения")
    expect(page.locator("#activityTitle")).to_have_text("Перевод")

    def card(word, column):
        return page.locator(f'.card[data-column="{column}"][data-id="{word}"]')

    page.locator('#roundSize [data-size="10"]').click()
    card(9, 0).click()
    card(7, 1).click()
    card(8, 1).click()
    card(9, 1).click()
    page.locator('#roundSize [data-size="5"]').click()
    page.reload()
    expect(page.locator(".card")).to_have_count(10)
    expect(page.locator("#lines path")).to_have_count(1)
    page.locator('#roundSize [data-size="10"]').click()
    expect(page.locator(".card")).to_have_count(20)
    expect(page.locator("#count")).to_have_text("1 / 10")
    card(8, 1).drag_to(card(8, 0))
    expect(page.locator("#lines .matched")).to_have_count(2)
    page.mouse.move(1, 1)
    assert page.locator("#lines path").evaluate_all(
        "paths => paths.every(p => getComputedStyle(p).opacity === '0.28')"
    )
    card(9, 0).hover()
    expect(page.locator("#lines .highlight")).to_have_count(1)
    for word in range(8):
        card(word, 0).click()
        card(word, 1).click()
    expect(page.locator("#count")).to_have_text("10 / 10")
    expect(page.locator("#details")).to_contain_text("9 из 10")
    page.locator("#reviewErrors").click()
    page.locator("#revisionInput").fill(page.evaluate("lessons[0].words[9][0]"))
    page.locator("#revisionInput").press("Enter")
    page.locator("#reviewNext").click()
    expect(page.locator("#details")).to_contain_text("9 из 10")
    page.locator("#dismiss").click()
    page.locator("#repeat").click()
    expect(page.locator('[data-stage="story"]')).to_have_attribute("aria-disabled", "false")
    page.locator("#helpButton").click()
    page.locator("#freeMode").check()
    page.locator("#dismiss").click()
    locked.click()
    expect(page.locator("#activityTitle")).to_have_text("Синонимы")
    expect(page.locator("#board .column")).to_have_count(2)
    page.locator("#helpButton").click()
    page.locator("#freeMode").uncheck()
    expect(page.locator("#activityTitle")).to_have_text("История")

    # Earlier versions recorded just the English part of a chain as partial.
    page.evaluate("""() => {
      const attempt = state.games["chain-0"];
      attempt.done = [0];
      attempt.partial = [1];
      attempt.mistakes = 2;
      delete attempt.missed;
      delete state.lessons[0].unlocked;
      state.lessons[0].stage = "chain";
      save();
    }""")
    for _ in range(2):
        page.reload()
        expect(page.locator("#activityTitle")).to_have_text("Синонимы")
        expect(page.locator("#count")).to_have_text("2 / 10")
        expect(page.locator("#lines path")).to_have_count(2)
    for word in range(2, 10):
        card(word, 0).click()
        card(word, 1).click()
    expect(page.locator("#details")).to_contain_text("Ошибок — 2")
    expect(page.locator("#details")).not_to_contain_text("С первой попытки")
    page.close()


def verify_completion(context, url, errors):
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.evaluate("""() => {
      localStorage.setItem(storageKey, JSON.stringify({
        learnedLessons:[0], learnedPhrases:[0], freeMode:true, block:0,
        games:{}, lastLesson:0, lessons:{0:{stage:"exam", studied:false, unlocked:0}}
      }));
    }""")
    page.reload()
    expect(page.locator(".tile.learned")).to_have_count(0)
    page.locator('[data-filter="learned"]').click()
    expect(page.locator("#empty")).to_contain_text("девять")
    page.locator("#resume").click()
    page.wait_for_selector("#answer")
    page.evaluate("""() => {
      for (let n=0; n<10; n++) {
        byId("answer").value = lessonWords[0][progress().exam.queue[0]][0];
        byId("recall").requestSubmit();
        if (n<9) byId("continueExam").click();
      }
    }""")
    expect(page.locator("#learned")).to_be_hidden()
    expect(page.locator("#continueExam")).to_contain_text("Слова")
    page.reload()
    expect(page.locator("#learned")).to_be_hidden()
    page.locator("#continueExam").click()
    expect(page.locator("#wordList")).to_be_visible()
    # Old train records matched 'improve' at 0 and 'protect' at 7. Only
    # 'protect' is still a target. Requeue the replacements in the final.
    page.evaluate("""() => {
      state.games["pair-0"] = {...newGame(), done:[0,7], previous:[0,7], missed:[0]};
      delete state.wordLists;
      save();
    }""")
    for _ in range(2):
        page.reload()
        assert page.evaluate('state.games["pair-0"].done') == [7]
        assert page.evaluate('state.games["pair-0"].previous') == [7]
        assert page.evaluate('state.games["pair-0"].missed') == []
        assert page.evaluate('progress().exam.done') == [7]
        assert sorted(page.evaluate('progress().exam.queue')) == [0,1,2,3,4,5,6,8,9]
        assert not page.evaluate("progress().examPassed")
    page.goto(url + "#phrases")
    expect(page.locator(".tile.learned")).to_have_count(0)
    page.locator(".openBlock").first.click()
    for n in range(5):
        expect(page.locator("#learned")).to_be_hidden()
        page.evaluate("""() => {
          for (let id=0;id<10;id++) {
            for (const col of columns) col[id].click();
          }
        }""")
        if n<4:
            page.locator("#advance").click()
    page.locator("#dismiss").click()
    expect(page.locator("#learned")).to_be_visible()
    page.locator("#repeat").click()
    page.reload()
    expect(page.locator("#learned")).to_be_visible()
    page.locator("#allBlocks").click()
    page.locator('[data-filter="learned"]').click()
    expect(page.locator(".tile")).to_have_count(1)
    expect(page.locator(".tile-progress")).to_contain_text("5/5")
    page.close()


def main():
    url = "https://wordlink.invalid/WordLink.html"
    artifact = Path(__file__).with_name("WordLink.html")
    errors = []

    def serve(route):
        if route.request.url.split("#")[0] == url:
            route.fulfill(path=artifact, content_type="text/html")
        else:
            errors.append(route.request.url)
            route.abort()

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which("chromium"))
        context = browser.new_context(offline=True)
        context.route("**/*", serve)
        verify_switching(context, url, errors)
        verify_completion(context, url, errors)
        # Use a fresh storage partition for the mobile default.
        context.close()
        context = browser.new_context(offline=True, viewport={"width": 390, "height": 844})
        context.route("**/*", serve)
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        verify_vocabulary(page)
        expect(page.locator(".tile")).to_have_count(6)
        for index in range(6):
            verify_lesson(page, index)
            assert not errors, errors
        page.locator("#menu").click()
        page.locator("#phrasesPage").click()
        expect(page.locator(".tile")).to_have_count(12)
        page.locator(".openBlock").first.click()
        expect(page.locator("#count")).to_be_visible()
        expect(page.locator("#nextStage")).to_be_hidden()
        expect(page.locator(".card")).to_have_count(20)
        page.locator('#roundSize [data-size="5"]').click()
        expect(page.locator(".card")).to_have_count(10)
        page.locator("#synonyms").click()
        expect(page.locator("#board .column")).to_have_count(2)
        page.locator("#translations").click()
        expect(page.locator(".examples li")).to_have_count(5)
        assert not errors, errors
        browser.close()
        print("All six lessons passed offline.")


if __name__ == "__main__":
    main()
