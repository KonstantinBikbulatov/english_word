"""Run with python3 test_offline.py after build.py. Requires Playwright and Chromium."""
import csv
import sys
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright


# Verified against CEFR-J Wordlist 1.5, Yukio Tono, Tokyo University of Foreign
# Studies (© Tono Laboratory). Pass the CSV path to recheck this offline snapshot.
# https://github.com/openlanguageprofiles/olp-en-cefrj
from audit_content import audit, audit_prompts, load_vocabulary, possible_answers, registry

VOCABULARY = load_vocabulary()
B1_NOUNS = {word for word, pos in VOCABULARY["B1"].items() if pos == "noun"}
A1_COMPOSITION = ["9 слов и 1 выражение"] * 18
A2_COMPOSITION = ["8 слов и 2 выражения", "9 слов и 1 выражение", "9 слов и 1 выражение",
                  "10 слов", "8 слов и 2 выражения", "9 слов и 1 выражение"] + ["9 слов и 1 выражение"] * 12

B2_COMPOSITION = ["9 слов и 1 выражение"] * 12

EXPRESSIONS = {
    "according to": "preposition", "instead of": "preposition", "meanwhile": "adverb",
    "next door": "adverb", "despite": "preposition", "otherwise": "adverb",
    "because of": "preposition", "whether": "conjunction", "unless": "conjunction",
    "via": "preposition", "including": "preposition", "throughout": "preposition",
    "whenever": "conjunction", "besides": "preposition", "beneath": "preposition",
    "provided": "conjunction", "regarding": "preposition", "wherever": "conjunction",
    "consequently": "adverb", "approximately": "adverb", "aloud": "adverb",
    "frequently": "adverb", "fluently": "adverb",
    "shortly": "adverb", "per": "preposition", "initially": "adverb",
    "eventually": "adverb", "afterwards": "adverb", "nevertheless": "adverb",
}
GAME_NOUNS = """
beaver giraffe whale ant parrot camel turtle gorilla spider bull
broccoli shrimp pineapple raspberry loaf cucumber bacon popcorn strawberry pie
kettle hammer sponge ladder wardrobe iron candle jar toothpaste hairdryer
volcano waterfall tornado cave daisy pond cliff sunset maple reef
ambulance ferry cashpoint crossing fountain skyscraper pharmacy motorcycle monument van
backpack helmet bracelet wristwatch purse tissue puzzle postcard sweatshirt necklace
dolphin kitten puppy lamb calf crow mosquito flock herd swarm
cabbage ginger lettuce mustard peanut salmon spinach tuna pork gravy
cushion dishwasher heater razor plug saucepan jug freezer bin saucer
comet stream jungle moss log snowstorm isle mountaintop sand frost
""".split()
COMPOSITION = ["9 слов и 1 выражение", "9 слов и 1 выражение", "8 слов и 2 выражения",
               "9 слов и 1 выражение", "10 слов", "9 слов и 1 выражение"] + ["9 слов и 1 выражение"] * 24
COMPOSITION[28] = "10 слов"  # monthly is an adjective in "monthly income".
LESSON_COUNT = len(COMPOSITION)
LESSONS_PER_PAGE = 6


def verify_vocabulary(page):
    plan = registry(sys.argv[1] if len(sys.argv) > 1 else None)
    courses = page.evaluate("courses")
    audit(courses, plan)
    report = audit_prompts(courses, plan, page.evaluate("helperGlossary"))
    assert not [r[:6] for r in report if r[5]], "Review alternate matches in the prompts export"
    assert possible_answers("new ___", "student", ["student", "person"], {("new", "person")}) == ["person"]
    if len(sys.argv) > 1:
        with open(sys.argv[1], encoding="utf-8-sig") as source:
            levels = {(word, row["pos"]): row["CEFR"] for row in csv.DictReader(source)
                      for word in row["headword"].split("/")}
        for word in GAME_NOUNS:
            assert levels[word, "noun"] == "B1", word
    lessons = page.evaluate("lessonWords")
    taught = [row[0].casefold() for rows in lessons for row in rows]
    assert len(taught) == len(set(taught)) == 10 * LESSON_COUNT
    assert len(lessons) == LESSON_COUNT
    assert set(page.evaluate("Object.keys(phraseTasks)")) == set(taught)
    assert set(taught) == set(VOCABULARY["B1"])
    assert set(taught).intersection(GAME_NOUNS) <= B1_NOUNS
    counts = set()
    for rows in lessons:
        expressions = [row[0] for row in rows if row[5].get("expressionType")]
        assert len(expressions) <= 2
        assert set(expressions) == {row[0] for row in rows if row[0] in EXPRESSIONS}
        counts.add(len(expressions))
    assert counts == {0, 1, 2}
    library = page.evaluate("phraseBlocks")
    assert sum(map(len, library)) == 120
    for rows in lessons + library:
        assert len(rows) == 10
        for word, synonym, ru, sentence, description, info in rows:
            assert all([word, synonym, ru, description, info["sound"], info["synonymSound"]])
            assert sentence.count("___") == info["combination"].count("___") == 1
    for rows in lessons:
        for column in (1, 2, 3, 4):
            assert len({row[column] for row in rows}) == 10


def verify_assembly(page, index):
    expect(page.locator("#activityTitle")).to_have_text("Собери фразу")
    expect(page.locator("#stepLabel")).to_contain_text("Шаг 7 из 9")
    expect(page.locator("#matching")).to_be_hidden()
    expect(page.locator('[data-stage="dialogue"]')).to_have_attribute("aria-disabled", "true")
    for i in range(10):
        if i == 0 and index == 0:
            page.locator("#phraseBank button").first.click()
            draft = page.evaluate("game.draft")
            page.reload()
            assert page.evaluate("game.draft") == draft
            expect(page.locator("#phraseCheck")).to_be_disabled()
            page.locator("#phraseAnswer button").click()
            expect(page.locator("#phraseBank :disabled")).to_have_count(0)
            page.evaluate("""() => {
              for (const button of byId('phraseBank').children) button.click();
            }""")
            page.locator("#phraseCheck").click()
            expect(page.locator("#phraseAnswer .misplaced")).to_have_count(1)
            expect(page.locator("#count")).to_have_text("0 / 10")
            page.locator("#phraseClear").click()
            page.locator("#phraseHint").click()
            expect(page.locator("#phraseAnswer .suggested")).to_have_count(1)
            assert page.evaluate("game.draft.chosen") == [0]
            page.locator("#phraseClear").click()
        expected = page.evaluate("""() => {
          const word = lessonWords[state.block][game.draft.id][0];
          const [prompt, ...answers] = phraseTasks[word];
          const tiles = answers[0].split('|').map(phraseTile);
          const [min, max] = {A1:[3,4], A2:[4,5], B1:[5,7], B2:[5,8]}[level];
          if (tiles.length < min || tiles.length > max || !answers[0].toLowerCase().replaceAll('|',' ').includes(word)
              || byId('phrasePrompt').textContent !== prompt) throw Error(word);
          const bank = [...byId('phraseBank').children];
          for (const answer of answers) {
            const parts = answer.split('|').map(phraseTile);
            if (bank.every((b,i) => b.textContent === parts[i]) ||
                [...parts].sort().join('|') !== [...tiles].sort().join('|')) throw Error(answer);
          }
          const answer = answers.at(-1);
          for (const part of answer.split('|').map(phraseTile)) {
            bank.find(b => !b.disabled && b.textContent === part).click();
          }
          byId('phraseCheck').click();
          return answer.replaceAll('|',' ');
        }""")
        if i == 0 and index == 0:
            page.reload()
        expect(page.locator("#phraseAnswer strong")).to_have_text(expected)
        expect(page.locator("#count")).to_have_text(f"{i + 1} / 10")
        page.locator("#phraseCheck").click()
    assert sorted(page.evaluate("game.done")) == list(range(10))
    expect(page.locator('[data-stage="dialogue"]')).to_have_attribute("aria-disabled", "false")
    expect(page.locator("#details")).to_contain_text("9 из 10" if index == 0 else "10 из 10")
    if index == 0:
        expect(page.locator("#reviewErrors")).to_contain_text("(1)")
        page.locator("#retry").click()
        expect(page.locator("#count")).to_have_text("0 / 10")
        assert page.evaluate("mastered(state.block)") == 10
        page.locator("#openSheet").click()
        page.locator('[data-stage="dialogue"]').click()
    else:
        page.locator("#advance").click()


def verify_lesson(page, index, composition=COMPOSITION):
    expect(page.locator("#catalogPage")).to_have_value(str(index // LESSONS_PER_PAGE + 1))
    page.locator(f'[data-block="{index}"]').click()
    expect(page.locator("#wordList tbody th .sound")).to_have_count(10)
    expect(page.locator("#wordList thead th")).to_have_count(2)
    expect(page.locator("#learned")).to_be_hidden()
    expect(page.locator("#stepLabel")).to_have_text("Шаг 1 из 9 · 0%")
    if index == 0:
        page.reload()
        expect(page.locator("#stepLabel")).to_have_text("Шаг 1 из 9 · 0%")
    words = page.evaluate("lessons[state.block].words")
    expressions = [row for row in words if row[5].get("expressionType")]
    expect(page.locator("#taskHint")).to_contain_text(composition[index])
    expect(page.locator("#wordList .expression-badge")).to_have_count(len(expressions))
    for row in expressions or words[:1]:
        target = page.get_by_role("button", name=row[0], exact=True)
        if expressions:
            expect(target.locator("..").locator(".expression-badge")).to_have_text(row[5]["expressionType"])
        target.click()
        expect(page.locator(".sample-row")).to_contain_text(row[0], ignore_case=True)
        expect(page.locator(".sample-row .related")).to_contain_text(row[1])
        expect(page.locator(".sample-row .sound")).to_have_text(row[5]["synonymSound"])
        target.click()
    page.locator("#wordScores").click()
    expect(page.locator("#details .expression-badge")).to_have_count(len(expressions))
    page.locator("#closeTable").click()
    page.locator("#backToGame").click()
    assert len({row[0] for row in words}) == 10

    size = 5 if index < 3 else 10
    if index == 3:
        page.locator('#roundSize [data-size="10"]').click()
    expect(page.locator('#roundSize [aria-pressed="true"]')).to_have_text(f"По {size} слов")
    for mode in ["pair", "combination", "description", "sentence"]:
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
            if mode != "pair":
                if index == 0:
                    page.locator('.card[data-column="0"]').first.click()
                    before = page.evaluate("JSON.stringify([game, selected.dataset.id])")
                    page.locator("#readingHelp").click()
                    expect(page.locator(".helper-lines p")).to_have_count(size)
                    page.locator(".helper-lines button").first.click()
                    expect(page.locator(".helper-result")).to_contain_text(" — ")
                    page.locator("#closeHelp").click()
                    assert page.evaluate("JSON.stringify([game, selected.dataset.id])") == before
                    page.locator('.card[data-column="0"]').first.click()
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
            for row in expressions or words[:1]:
                page.locator(".story-word").nth([w.lower() for w in highlighted].index(row[0])).click()
                meaning = page.evaluate("word => lessons[state.block].context?.[word]", row[0])
                expect(page.locator(".story-meaning")).to_contain_text(meaning or row[2])
                expect(page.locator(".story-meaning")).to_contain_text(row[5]["sound"])
            selected = page.evaluate("lessons[state.block].review")
            if selected:
                assert set(selected) == {s.lower() for s in page.locator(".story-review").all_text_contents()}
                grammar = page.locator("#passage .grammar")
                grammar.locator("summary").click()
                expect(grammar).to_contain_text(page.evaluate("lessons[state.block].grammar[1]"))
                grammar.locator("summary").click()
            if index >= 3:
                # The hint identifies the source lesson, independently of exercise progress.
                earlier = page.evaluate("lessonWords.slice(0, state.block)")
                review = page.locator(".story-review").first
                text = review.inner_text().lower()
                assert text not in {row[0] for row in words}
                source, previous = next((i, row) for i, lesson in enumerate(earlier)
                                        for row in lesson if row[0] == text)
                before = page.locator("#stepLabel").inner_text()
                review.click()
                expect(page.locator(".story-meaning")).to_contain_text(previous[2])
                expect(page.locator(".story-meaning")).to_contain_text(f"Урок {source+1}")
                expect(page.locator("#stepLabel")).to_have_text(before)
            translate = page.locator(".activity-head #translateStory")
            expect(translate).to_have_attribute("aria-pressed", "false")
            translate.click()
            expect(page.locator(".story-russian").first).to_be_visible()
            translate.click()
            expect(page.locator(".story-russian").first).to_be_hidden()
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
            expect(translate).to_be_hidden()
            expect(page.locator("#stepLabel")).to_have_text("Шаг 4 из 9 · 33%")

    verify_assembly(page, index)
    expect(page.locator("#activityTitle")).to_have_text("Диалог")
    turns = page.evaluate("lessons[state.block].dialogue")
    for row in expressions:
        assert any(row[0] in turn["answer"].lower() for turn in turns)
    for i, turn in enumerate(turns):
        if i == 1:
            page.reload()
            expect(page.locator(".outgoing")).to_have_count(1)
        expect(page.locator(".incoming").last).to_have_text(turn["question"])
        if i == 0:
            page.locator("#conversation .responses").get_by_text(turn["alternatives"][0], exact=True).click()
            expect(page.locator("#storyNext")).to_be_disabled()
            expect(page.locator(".outgoing")).to_have_count(0)
        page.locator("#conversation .responses").get_by_text(turn["answer"], exact=True).click()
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
        typed = {"flavour": "flavor", "recognise": "recognize",
                 "colour": "color", "organiser": "organizer"}.get(word, word)
        if word in EXPRESSIONS or " " in word:
            typed = word.upper().replace(" ", "  ")
        page.locator("#answer").fill(typed)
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
    if (index + 1) % LESSONS_PER_PAGE == 0:
        expect(page.locator("#continueExam")).to_contain_text("Контрольная")
        page.locator("#continueExam").click()
        expect(page.locator("#checkpointPrompt")).to_be_visible()
        page.locator("#dismiss").click()
        page.locator(f'[data-block="{index}"]').click()
    page.locator("#openSheet").click()
    expect(page.locator("#sheet .complete")).to_have_count(9)
    page.locator('#sheet [data-stage="pair"]').click()
    expect(page.locator("#stepLabel")).to_have_text("Шаг 2 из 9 · 100%")
    page.locator("#allBlocks").click()
    expect(page.locator(".tile.learned .mark")).to_have_count(index % LESSONS_PER_PAGE + 1)
    expect(page.locator("button.mark")).to_have_count(0)
    expect(page.locator(f'[data-block="{index}"] .tile-progress')).to_have_text("100%")


def verify_switching(context, url, errors):
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_viewport_size({"width": 1150, "height": 900})
    page.goto(url + "#block-1")
    expect(page.locator("header #lessonNav")).to_be_visible()
    expect(page.locator("#prev")).to_be_disabled()
    expect(page.locator("#translateStory")).to_be_hidden()
    page.evaluate("document.fonts.ready")
    buddy = page.locator(".buddy").bounding_box()
    edge = page.locator(".game").bounding_box()["y"]
    assert buddy["y"] < edge < buddy["y"] + buddy["height"] <= edge + 12
    page.locator("#next").click()
    expect(page.locator("#heading")).to_have_text("Чужой чемодан")
    page.set_viewport_size({"width": 390, "height": 844})
    expect(page.locator(".intro #lessonNav")).to_be_visible()
    expect(page.locator(".buddy")).to_be_hidden()
    page.locator("#prev").click()
    expect(page.locator("#heading")).to_have_text("Место 24")
    page.locator("#openSheet").click()
    page.set_viewport_size({"width": 1150, "height": 900})
    expect(page.locator("#sheet")).to_be_hidden()
    expect(page.locator("header #lessonNav")).to_be_visible()
    expect(page.locator("#lessonNav")).to_have_count(1)
    expect(page.locator('#introSize [aria-pressed="true"]')).to_have_text("По 10 слов")
    page.locator('#introSize [data-size="5"]').click()
    page.locator("#backToGame").click()
    expect(page.locator(".card")).to_have_count(10)
    page.locator("#fold").click()
    expect(page.locator("#stagePanel")).to_be_hidden()
    page.reload()
    expect(page.locator("#stagePanel")).to_be_hidden()
    page.locator("#fold").click()
    locked = page.locator('[data-stage="assemble"]')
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
    expect(page.locator("#activityTitle")).to_have_text("Собери фразу")
    expect(page.locator("#phraseBank")).to_be_visible()
    page.locator("#helpButton").click()
    page.locator("#freeMode").uncheck()
    expect(page.locator("#activityTitle")).to_have_text("История")

    # Old synonym scores do not count as sentence building. Keep access and other scores.
    page.evaluate("""() => {
      delete state.assemblyIntroduced;
      delete state.games["assemble-0"];
      state.games["chain-0"] = {...newGame(), done:[0,1,2,3,4,5,6,7,8,9]};
      Object.assign(progress(), {stage:"chain", mode:"chain", unlocked:5});
      state.mode = "chain";
      save();
    }""")
    for _ in range(2):
        page.reload()
        expect(page.locator("#activityTitle")).to_have_text("Собери фразу")
        expect(page.locator("#count")).to_have_text("0 / 10")
        assert page.evaluate("stageScores(0).pair") == 1
        assert page.evaluate("progress().unlocked") == 6
        assert not page.evaluate("isLearned(0)")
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
    assert page.evaluate("""() => Object.values(state.reviewSchedule).length === 10 &&
      Object.values(state.reviewSchedule).every(item => item.due === reviewDay() + 1)""")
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
    # A saved 9 + 1 update should keep nine answers and the archived phrase results.
    page.evaluate("""() => {
      const all = Array.from({length:10}, (_, i) => i);
      state.wordLists[0][9] = 'apology';
      state.games['pair-0'] = {...newGame(), done:all};
      state.games['phrase-pair-0'] = {...newGame(), done:[0,3,8]};
      progress().exam = {queue:[], done:all, missed:[], gapIds:all.slice(5)};
      progress().examPassed = true;
      save();
    }""")
    page.reload()
    assert page.evaluate('state.games["pair-0"].done') == list(range(9))
    assert page.evaluate('progress().exam.queue') == [9]
    assert page.evaluate('state.games["phrase-pair-0"].done') == [0, 3, 8]
    # Updating the cafe and shop lessons replaces just one item in each.
    page.evaluate("""() => {
      for (const [index, word, id] of [[2, 'option', 7], [4, 'because of', 9]]) {
        state.wordLists[index][id] = word;
        const done = Array.from({length:10}, (_, i) => i);
        state.games[gameKey(index, 'sentence')] = {...newGame(), done};
        state.lessons[index] = {examPassed:true, unlocked:8, exam:{queue:[], done, missed:[id]}};
      }
      save();
    }""")
    for _ in range(2):
        page.reload()
        for index, slot in [(2, 7), (4, 9)]:
            assert page.evaluate("i => state.lessons[i].exam.queue", index) == [slot]
            assert page.evaluate("i => state.lessons[i].exam.missed", index) == []
            assert page.evaluate("i => state.games[gameKey(i, 'sentence')].done", index) == [
                n for n in range(10) if n != slot]
    for fragment in ("#phrases", "#phrases-3"):
        page.goto(url + fragment)
        expect(page.locator("#catalog")).to_be_visible()
        expect(page.locator("#heading")).to_have_text("Мои уроки")
        expect(page.locator(".tile")).to_have_count(LESSONS_PER_PAGE)
        expect(page.locator(".courses, #phrasesPage, #wordsPage")).to_have_count(0)
    search = page.locator("input[type=search]")
    for index, text in enumerate(["according to", "instead of", "next door", "despite", "decision", "otherwise",
                                  "wrist", "part-time", "landlord", "postman", "gardening", "applause"]):
        search.fill(text.upper().replace(" ", "   "))
        expect(page.locator(".tile")).to_have_count(1)
        expect(page.locator(".openBlock")).to_have_attribute("data-block", str(index))
    page.close()


def verify_daily_review(context, url, errors):
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.clock.set_fixed_time("2026-03-07T12:00:00Z")
    page.goto(url)
    expect(page.locator("#dailyStatus")).to_contain_text("итогового испытания")
    expect(page.locator("#dailyReview")).to_be_hidden()
    expect(page.locator("#startReview")).to_be_hidden()
    page.evaluate("""() => {
      // Save from the previous release, with two completed exams.
      delete state.reviewSchedule;
      state.lastLesson = 6;
      for (const index of [0, 6]) {
        state.lessons[index] = {
          examPassed: true, studied: true, quizStep: 3, read: true, dialogueDone: true, unlocked: 8,
          exam: {done: lessonWords[index].map((_, i) => i), queue: [], missed: []}
        };
        for (const mode of practiceModes) {
          state.games[gameKey(index, mode)] = {done: state.lessons[index].exam.done, missed: []};
        }
      }
      save();
    }""")
    page.reload()
    expect(page.locator("#dailyStatus")).to_have_text("К повторению · 20 слов")
    expect(page.locator("#startReview")).to_have_text("Повторить 10 слов")

    page.locator("#startReview").click()
    expect(page.locator("#dailyRecall label")).to_have_text("платформа")
    page.locator("#dailyAnswer").fill("  PLATFORM  ")
    page.locator("#dailyAnswer").press("Enter")
    expect(page.locator("#details")).to_contain_text("через 3 дня")
    page.locator("#dailyNext").click()
    expect(page.locator("#dailyRecall label")).to_have_attribute("lang", "en")
    expect(page.locator("#details .story-step")).to_contain_text("Перед финалом")
    page.locator("#dailySkip").click()
    expect(page.locator("#details")).to_contain_text("завтра")
    page.locator("#dismiss").click()
    page.reload()
    expect(page.locator("#dailyStatus")).to_have_text("К повторению · 18 слов")
    assert page.evaluate("""() => {
      const day = reviewDay();
      return state.reviewSchedule.platform.due === day + 3 &&
             state.reviewSchedule.clinic.due === day + 1 &&
             isLearned(0) && isLearned(6);
    }""")

    for remaining in (8, 0):
        batch = page.evaluate("""() => scheduledWords()
          .filter(({schedule}) => schedule.due <= reviewDay())
          .slice(0, reviewBatchSize).map(({row}) => row[0])""")
        page.locator("#startReview").click()
        for word in batch:
            page.locator("#dailyAnswer").fill(word)
            page.locator("#dailyAnswer").press("Enter")
            page.locator("#dailyNext").click()
        expect(page.locator("#dialogTitle")).to_have_text("Повторение завершено")
        expect(page.locator("#details")).to_contain_text(f"{len(batch)} из {len(batch)}")
        expect(page.locator("#dailyMore")).to_have_count(int(bool(remaining)))
        page.locator("#closeDaily").click()
    expect(page.locator("#startReview")).to_be_hidden()
    expect(page.locator("#dailyStatus")).to_contain_text("На сегодня всё")

    page.clock.set_fixed_time("2026-03-08T12:00:00Z")
    page.reload()
    expect(page.locator("#startReview")).to_have_text("Повторить 1 слово")
    page.locator("#startReview").click()
    expect(page.locator("#dailyRecall label")).to_have_text("клиника")
    page.locator("#dailyAnswer").fill("wrong")
    page.locator("#dailyAnswer").press("Enter")
    expect(page.locator("#details")).to_contain_text("завтра")
    page.locator("#dismiss").click()

    # The learned filter scans all pages before rendering its only page.
    page.locator('[data-filter="learned"]').click()
    expect(page.locator(".tile")).to_have_count(2)
    expect(page.locator('[data-block="6"]')).to_be_visible()
    expect(page.locator("#catalogPager")).to_be_hidden()
    expect(page.locator("#meetingCheckpoint")).to_be_hidden()
    expect(page.locator("#seriesLine")).to_be_hidden()
    page.close()


def verify_resume_and_cards(context, url, errors):
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_viewport_size({"width": 320, "height": 568})
    page.goto(url + "#block-20")
    page.locator("#backToGame").click()
    page.evaluate("document.fonts.ready")
    for size in (5, 10):
        page.locator(f'#roundSize [data-size="{size}"]').click()
        expect(page.locator(".card")).to_have_count(2 * size)
        assert page.evaluate("""() => [...board.querySelectorAll('.card')].every(card =>
          card.scrollHeight <= card.clientHeight + 1)""")
        if size == 5:
            card = page.locator('.card[data-column="0"]').first
            target = card.get_attribute("data-id")
            card.click()
            page.locator(f'.card[data-column="1"][data-id="{target}"]').click()
        expect(page.locator("#lines .matched")).to_have_count(1)
    page.locator("#allBlocks").click()
    page.reload()
    expect(page.locator("#catalogPage")).to_have_value("4")
    expect(page.locator("#resume")).to_contain_text("Ярмарка книг")
    expect(page.locator("#resume")).to_contain_text("Перевод · 1 из 10")
    assert page.evaluate("""() => {
      const key = selector => {
        const el = document.querySelector(selector);
        return [el.dataset.sheet, getComputedStyle(el).backgroundPosition].join();
      };
      return key('#resume .art') === key('[data-block="19"] .art')
        && key('#resume .art') !== key('[data-block="18"] .art');
    }""")
    page.locator("#resume").click()
    expect(page.locator("#lines .matched")).to_have_count(1)
    expect(page.locator("#heading")).to_have_text("Ярмарка книг")
    assert not errors, errors
    page.close()


def verify_catalog_pages(page):
    expect(page.locator(".tile")).to_have_count(LESSONS_PER_PAGE)
    expect(page.locator("#meetingCheckpoint")).to_be_visible()
    expect(page.locator("#seriesCount")).to_have_text("0 из 6 пройдено")
    expect(page.locator("#checkpointLabel")).to_have_text("Контрольная · Уроки 1–6")
    expect(page.locator("#startCheckpoint")).to_be_hidden()
    controls = page.locator("#catalogPager > *")
    def positions():
        return controls.evaluate_all("els => els.map(el => el.getBoundingClientRect().x)")
    initial = positions()
    assert len(initial) == 3 and 0 <= initial[0] < initial[1] < initial[2]
    for number in range(1, LESSON_COUNT // LESSONS_PER_PAGE + 1):
        page.locator("#catalogPage").select_option(str(number))
        assert positions() == initial
        assert page.locator("#catalogPrev").is_disabled() == (number == 1)
        assert page.locator("#catalogNext").is_disabled() == (number == LESSON_COUNT // LESSONS_PER_PAGE)
        assert page.evaluate("""() => {
          const key = el => [el.backgroundImage, el.backgroundPosition, el.backgroundSize].join();
          const resume = key(getComputedStyle(document.querySelector('#resume .art')));
          const first = key(getComputedStyle(document.querySelector('.openBlock .art')));
          return resume === first && document.documentElement.scrollWidth <= innerWidth;
        }""")
    page.locator("#catalogPrev").click()
    expect(page.locator("#seriesRange")).to_have_text("Уроки 19–24")
    page.locator("#catalogPage").select_option("1")
    expect(page.locator("#catalogPrev")).to_be_disabled()
    page.locator("#catalogNext").click()
    expect(page.locator("#catalogPage")).to_have_value("2")
    expect(page.locator('[data-block="6"]')).to_be_visible()
    expect(page.locator("#meetingCheckpoint")).to_be_visible()
    expect(page.locator("#checkpointLabel")).to_have_text("Контрольная · Уроки 7–12")
    expect(page.locator("#checkpointTitle")).to_have_text("Концерт во дворе")
    expect(page.locator("#startCheckpoint")).to_be_hidden()
    expect(page.locator('[data-block="0"]')).to_have_count(0)
    expect(page.locator("#catalogNext")).to_be_enabled()
    page.locator('[data-block="6"]').click()
    expect(page.locator("#heading")).to_contain_text("Перед финалом")
    page.reload()
    page.locator("#allBlocks").click()
    expect(page.locator("#catalogPage")).to_have_value("2")
    page.locator("#find").click()
    page.locator("input[type=search]").fill("ПЛАТФОРМА")
    expect(page.locator('[data-block="0"]')).to_be_visible()
    expect(page.locator("#catalogPager")).to_be_hidden()
    expect(page.locator("#meetingCheckpoint")).to_be_hidden()
    expect(page.locator("#seriesLine")).to_be_hidden()
    page.locator("input[type=search]").fill("APPLAUSE")
    expect(page.locator('[data-block="11"]')).to_be_visible()
    page.locator("#find").click()
    expect(page.locator("#catalogPage")).to_have_value("1")
    page.locator("#catalogPage").select_option("2")
    expect(page.locator('[data-block="11"]')).to_be_visible()
    page.locator("#catalogPrev").click()
    expect(page.locator('[data-block="0"]')).to_be_visible()


def verify_checkpoint(page, number):
    first = number == 1
    title, context, wrong, recall, missed = [
        ("Успеть на встречу", "8:10 train to York", "It arrives at platform 3 at 10:40.",
         (" IN   SPITE OF ", "refund,"), "platform · otherwise"),
        ("Концерт во дворе", "hurt my wrist", "He has lost his voice.", ("find", " VOLUNTEER "), "wrist · choir"),
        ("Велопоход с классом", "on the bus", "To collect his bike.", ("tent", "UPLOAD"), "helmet · kitten"),
        ("Фестиваль на острове", "at noon", "The morning ferry.", ("race", "workshop"), "ferry · visible"),
        ("Начало новой жизни", "closed to cars", "Let’s stay at home.",
         ("active", " EXPENSE "), "transport · scholarship"),
    ][number - 1]
    expect(page.locator("#checkpointTitle")).to_have_text(title)
    expect(page.locator("#checkpointStatus")).to_contain_text("6 заданий")
    expect(page.locator("#checkpointLock")).to_be_hidden()
    expect(page.locator("#seriesProgress .filled")).to_have_count(6)
    expect(page.locator("#resume")).to_contain_text(title)
    assert page.evaluate("""() => seriesCheckpoint(catalogPage).tasks.every(({word}, i) =>
      lessonWords[(catalogPage - 1) * lessonsPerPage + i].some(row => row[0] === word))""")

    page.evaluate("""() => {
      const tasks = seriesCheckpoint(catalogPage).tasks;
      state.reviewSchedule[tasks[0].word] = {due: reviewDay() + 30, step: 4};
      state.reviewSchedule[tasks[5].word] = {due: reviewDay(), step: 3};
      save();
    }""")
    page.locator("#resume").click()
    expect(page.locator("#dialogTitle")).to_have_text(title)
    expect(page.locator(".checkpoint-context")).to_contain_text(context)
    page.get_by_role("button", name=wrong, exact=True).click()
    expect(page.locator("#dialogTitle")).to_have_text("Подходящий ответ")

    page.reload()
    expect(page.locator("#startCheckpoint")).to_have_text("Продолжить")
    page.locator("#startCheckpoint").click()
    expect(page.locator("#details .story-step")).to_contain_text("1 из 6")
    page.locator("#checkpointNext").click()
    for answer in page.evaluate("seriesCheckpoint(catalogPage).tasks.slice(1,3).map(t => t.choices[0])"):
        page.get_by_role("button", name=answer, exact=True).click()
        expect(page.locator("#dialogTitle")).to_have_text("Верно!")
        page.locator("#checkpointNext").click()
    for answer in recall:
        page.locator("#checkpointAnswer").fill(answer)
        page.locator("#checkpointAnswer").press("Enter")
        expect(page.locator("#dialogTitle")).to_have_text("Верно!")
        page.locator("#checkpointNext").click()
    page.locator("#checkpointSkip").click()
    page.locator("#checkpointNext").click()
    expect(page.locator("#details")).to_contain_text("4 из 6")
    expect(page.locator(".review-list")).to_have_text(missed)
    assert page.evaluate("""() => {
      const tasks = seriesCheckpoint(catalogPage).tasks;
      const early = state.reviewSchedule[tasks[0].word];
      return early.due === reviewDay() + 1 && early.step === 0 &&
        state.reviewSchedule[tasks[5].word].due === reviewDay();
    }""")

    page.reload()
    expect(page.locator("#checkpointStatus")).to_contain_text("лучший результат 4 из 6")
    if not first:
        page.locator("#catalogPrev").click()
        expect(page.locator("#checkpointStatus")).to_contain_text("лучший результат 6 из 6")
        page.locator("#catalogNext").click()
    page.locator("#startCheckpoint").click()
    page.locator("#checkpointRetry").click()
    expect(page.locator("#details .story-step")).to_contain_text("1 из 6")
    page.evaluate("""() => {
      for (const task of seriesCheckpoint(catalogPage).tasks) {
        if (task.choices) {
          [...document.querySelectorAll(".checkpoint-options button")]
            .find(option => option.textContent === task.choices[0]).click();
        } else {
          byId("checkpointAnswer").value = task.word;
          byId("checkpointRecall").requestSubmit();
        }
        byId("checkpointNext").click();
      }
    }""")
    expect(page.locator("#details")).to_contain_text("6 из 6")
    expect(page.locator(".review-list")).to_have_count(0)
    expect(page.locator("#checkpointStatus")).to_contain_text("лучший результат 6 из 6")
    page.locator("#checkpointDone").click()
    end = number * LESSONS_PER_PAGE
    next_end = min(end + LESSONS_PER_PAGE, LESSON_COUNT)
    expect(page.locator("#seriesRange")).to_have_text(f"Уроки {next_end - LESSONS_PER_PAGE + 1}–{next_end}")
    expect(page.locator("#instruction")).to_have_text(f"Пройдено {end} из {LESSON_COUNT}")
    if end < LESSON_COUNT:
        expect(page.locator("#startCheckpoint")).to_be_hidden()
        expect(page.locator("#resume")).to_contain_text(f"Урок {end + 1} ")


def verify_legacy_checkpoint(page):
    page.evaluate("""() => {
      delete state.checkpoints.meeting;
      state.meetingCheckpoint = {best: 5, attempt: {answers:[true,true,true,true,true,true,false], feedback:true}};
      state.catalogPage = 1;
      save();
    }""")
    page.reload()
    page.locator("#resume").click()
    expect(page.locator(".story-step")).to_contain_text("7 из 7")
    page.locator("#checkpointNext").click()
    expect(page.locator("#details")).to_contain_text("6 из 7")
    page.locator("#checkpointRetry").click()
    expect(page.locator(".story-step")).to_contain_text("1 из 6")
    page.reload()
    assert page.evaluate("state.meetingCheckpoint.best === 6 && state.checkpoints.concert.best === 6")
    expect(page.locator("#checkpointStatus")).to_contain_text("6 заданий")


def finish_series(page, title):
    expect(page.locator("#resume")).to_contain_text(title)
    page.click("#startCheckpoint")
    page.evaluate("""() => {
      for (const [i, task] of seriesCheckpoint(catalogPage).tasks.entries()) {
        if (!lessonWords[(catalogPage - 1) * lessonsPerPage + i].some(row => row[0] === task.word)) throw Error(task.word);
        if (task.choices) {
          [...document.querySelectorAll('.checkpoint-options button')]
            .find(b => b.textContent === task.choices[0]).click();
        } else {
          byId('checkpointAnswer').value = task.word;
          byId('checkpointRecall').requestSubmit();
        }
        if (byId('dialogTitle').textContent !== 'Верно!') throw Error(task.word);
        byId('checkpointNext').click();
      }
    }""")
    expect(page.locator("#details")).to_contain_text("6 из 6")
    page.click("#checkpointDone")


def verify_a1(context, url, errors):
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "#b2-block-1")
    page.click("#backToGame")
    page.click("#allBlocks")
    previous = page.evaluate("profile.b2")
    page.click("[data-level=A1]")
    expect(page.locator("#instruction")).to_have_text("Пройдено 0 из 18")
    expect(page.locator("#tiles [data-sheet=a1]")).to_have_count(6)
    expect(page.locator("#catalogPage option")).to_have_count(3)
    page.click("#find")
    page.fill(".search input", "color")
    expect(page.locator('[data-block="7"]')).to_be_visible()
    page.click("#find")
    taught = page.evaluate("lessonWords.flatMap(rows => rows.map(row => row[0]))")
    assert set(taught) == set(VOCABULARY["A1"]) == set(page.evaluate("Object.keys(phraseTasks)"))
    assert set(taught).isdisjoint(page.evaluate("gamePacks.mixed.words"))
    for index in range(len(A1_COMPOSITION)):
        print(f"A1 lesson {index+1}", flush=True)
        verify_lesson(page, index, A1_COMPOSITION)
        if index in (5, 11):
            finish_series(page, "В гости к Сэму" if index == 5 else "Забытое фото")
            expect(page.locator("#catalogPage")).to_have_value(str(index // 6 + 2))
            expect(page.locator("#startCheckpoint")).to_be_hidden()
        assert not errors, errors
    finish_series(page, "Семейные выходные")
    assert set(page.evaluate("Object.keys(state.reviewSchedule)")) == set(taught)
    assert page.evaluate("profile.b2") == previous
    page.goto(url + "#b2-block-1")
    expect(page.locator("#activityTitle")).to_have_text("Перевод")
    page.goto(url + "#a1-block-9")
    expect(page.locator("#heading")).to_have_text("Где ключ?")
    page.click("#allBlocks")
    page.reload()
    expect(page.locator("[data-level=A1]")).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#instruction")).to_have_text("Пройдено 18 из 18")
    for number in ("3", "2", "1"):
        page.select_option("#catalogPage", number)
        expect(page.locator("#checkpointStatus")).to_contain_text("лучший результат 6 из 6")
    assert not errors, errors
    page.close()


def verify_b2(context, url, errors):
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "#a2-block-2")
    page.click("#backToGame")
    page.click("#allBlocks")
    previous = page.evaluate("[profile.a2, profile.games, profile.lessons]")
    page.click("[data-level=B2]")
    expect(page.locator("#instruction")).to_have_text("Пройдено 0 из 12")
    page.reload()
    expect(page.locator("[data-level=B2]")).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#catalogPage option")).to_have_count(2)
    expect(page.locator("#startCheckpoint")).to_be_hidden()
    expect(page.locator('#tiles [data-sheet="b2"]')).to_have_count(6)
    taught = [row[0] for group in page.evaluate("lessonWords") for row in group]
    assert len(taught) == len(set(taught)) == 10 * len(B2_COMPOSITION)
    assert set(taught) == set(VOCABULARY["B2"])
    assert set(taught) == set(page.evaluate("Object.keys(phraseTasks)"))
    assert set(taught).isdisjoint(page.evaluate("[...a2Lessons, ...b1Lessons].flatMap(l => l.words.map(r => r[0]))"))
    assert set(taught).isdisjoint(page.evaluate("gamePacks.mixed.words"))
    page.click("#find")
    page.fill(".search input", "owing to")
    expect(page.locator(".tile")).to_have_count(1)
    expect(page.locator(".openBlock")).to_have_attribute("data-block", "2")
    page.click("#find")
    for index in range(len(B2_COMPOSITION)):
        print(f"B2 lesson {index+1}", flush=True)
        verify_lesson(page, index, B2_COMPOSITION)
        assert not errors, errors
        if index == 5:
            finish_series(page, "Фестиваль на побережье")
    finish_series(page, "Городской проект")
    assert set(page.evaluate("Object.keys(state.reviewSchedule)")) == set(taught)
    assert page.evaluate("[profile.a2, profile.games, profile.lessons]") == previous
    page.goto(url + "#block-1")
    expect(page.locator("#lessonLevel")).to_have_text("B1")
    page.goto(url + "#a2-block-2")
    expect(page.locator("#lessonLevel")).to_have_text("A2")
    expect(page.locator("#activityTitle")).to_have_text("Перевод")
    page.goto(url + "#b2-block-1")
    expect(page.locator("#heading")).to_have_text("Фото без даты")
    expect(page.locator("#lessonLevel")).to_have_text("B2")
    page.click("#allBlocks")
    page.reload()
    expect(page.locator("#instruction")).to_have_text("Пройдено 12 из 12")
    expect(page.locator("#checkpointStatus")).to_contain_text("лучший результат 6 из 6")
    assert not errors, errors
    page.close()


def verify_a2(context, url, errors):
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "#block-1")
    page.click("#backToGame")
    page.evaluate("""() => {
      const id = visibleIds[0];
      board.querySelectorAll('.card[data-id="' + id + '"]').forEach(card => card.click());
    }""")
    page.click("#allBlocks")
    expect(page.locator("#resume")).to_contain_text("1 из 10")
    b1 = page.evaluate("[state.games, state.lessons, state.reviewSchedule]")
    page.click("[data-level=A2]")
    expect(page.locator("#instruction")).to_have_text("Пройдено 0 из 18")
    page.reload()
    expect(page.locator("[data-level=A2]")).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#resume")).to_contain_text("Не та остановка")
    expect(page.locator("#catalogPager")).to_be_visible()
    expect(page.locator("#catalogPage option")).to_have_count(3)
    page.click("#catalogNext")
    expect(page.locator("#resume")).to_contain_text("Обед без лука")
    expect(page.locator("#checkpointTitle")).to_have_text("Выходной у моря")
    expect(page.locator("#tiles .tile")).to_have_count(6)
    assert page.evaluate("""() => {
      const tiles = [...byId('tiles').querySelectorAll('.art')];
      return tiles.every(tile => tile.dataset.sheet === "a2-trips") &&
        new Set(tiles.map(tile => getComputedStyle(tile).backgroundPosition)).size === 6;
    }""")
    page.reload()
    expect(page.locator("#catalogPage")).to_have_value("2")
    page.click("#catalogPrev")
    expect(page.locator("#startCheckpoint")).to_be_hidden()
    taught = [row[0] for group in page.evaluate("lessonWords") for row in group]
    assert len(taught) == len(set(taught)) == 10 * len(A2_COMPOSITION)
    assert set(taught) == set(VOCABULARY["A2"])
    assert set(taught).isdisjoint(page.evaluate("b1Lessons.flatMap(l => l.words.map(r => r[0]))"))
    assert set(taught).isdisjoint(page.evaluate("gamePacks.mixed.words"))
    assert set(taught) == set(page.evaluate("Object.keys(phraseTasks)"))
    page.click('#playTabs a[href="#games"]')
    page.click('[data-pack=city]')
    page.click('[data-play=pictures]')
    page.reload()
    expect(page.locator("#pictures .picture")).to_have_count(9)
    page.click('#playTabs a[href="#"]')
    expect(page.locator("#instruction")).to_have_text("Пройдено 0 из 18")
    for index in range(len(A2_COMPOSITION)):
        print(f"A2 lesson {index+1}", flush=True)
        verify_lesson(page, index, A2_COMPOSITION)
        assert not errors, errors
        if (index + 1) % LESSONS_PER_PAGE:
            continue
        number = (index + 1) // LESSONS_PER_PAGE
        title = ["Праздник в парке", "Выходной у моря", "Поездка с друзьями"][number - 1]
        finish_series(page, title)
        if index + 1 < len(A2_COMPOSITION):
            expect(page.locator("#catalogPage")).to_have_value(str(number + 1))
            expect(page.locator("#startCheckpoint")).to_be_hidden()
    assert set(page.evaluate("Object.keys(state.reviewSchedule)")) == set(taught)
    page.click("[data-level=B1]")
    expect(page.locator("#resume")).to_contain_text("1 из 10")
    assert page.evaluate("[state.games, state.lessons, state.reviewSchedule]") == b1
    page.click("[data-level=A2]")
    expect(page.locator("#instruction")).to_have_text("Пройдено 18 из 18")
    page.reload()
    expect(page.locator("#checkpointStatus")).to_contain_text("лучший результат 6 из 6")
    expect(page.locator("#checkpointTitle")).to_have_text("Поездка с друзьями")
    page.click("#catalogPrev")
    expect(page.locator("#checkpointStatus")).to_contain_text("лучший результат 6 из 6")
    page.goto(url + "#block-1")
    expect(page.locator("#heading")).to_have_text("Место 24")
    expect(page.locator("#count")).to_contain_text("1 / 10")
    assert not errors, errors
    page.close()


def verify_minigames(context, url, errors):
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.set_default_timeout(5000)
    course = "[state.lessons, state.games, state.reviewSchedule, state.lastLesson]"
    progress = page.evaluate(course)
    page.click('#playTabs a[href="#games"]')
    expect(page.locator("#gameSets button")).to_have_count(8)
    packs = page.evaluate("Object.fromEntries(Object.entries(gamePacks).map(([k,p]) => [k,p.words]))")
    mixed = packs.pop("mixed")
    assert len(mixed) == len(set(mixed)) == 120
    assert all(len(group) == 10 for group in packs.values())
    assert set(mixed) == set().union(*packs.values())
    city = packs["city"]
    original = set(city + packs["daily"])
    assert original <= B1_NOUNS
    assert set(mixed) - original == set(GAME_NOUNS)

    # A shorter retry must work even when its pool has fewer than nine words.
    page.evaluate("""() => {
      for (let n = 1; n <= gamePacks.mixed.words.length; n++) {
        const pool = shuffle(gamePacks.mixed.words).slice(0, n);
        for (let k = 1; k <= Math.min(10, n); k++) {
          const plan = shuffle(pool).slice(0, k);
          const {board, reserve} = pictureDeck(plan, pool);
          const deck = [...board, ...reserve];
          if (board.length !== 9 || reserve.length !== k - 1 || new Set(deck).size !== deck.length ||
              deck.some(word => !gamePacks.mixed.words.includes(word))) throw Error('Invalid deck');
          let last = -1;
          for (const word of plan) {
            const index = board.indexOf(word);
            if (index < 0 || index === last) throw Error('Missing or just revealed answer');
            if (reserve.length) board[index] = reserve.shift();
            last = index;
          }
        }
      }
    }""")
    # All panels, including replacements and shorter retries, must stay in the topic.
    for topic in ("city", "daily", "animals", "food", "home", "nature"):
        allowed = packs[topic] + packs[topic + "2"]
        page.evaluate("""words => {
          for (let i = 1; i <= 10; i++) {
            const pool = shuffle(words).slice(0, i);
            const {board, reserve} = pictureDeck(pool, pool);
            if ([...board, ...reserve].some(w => !words.includes(w))) throw Error('Wrong topic');
          }
        }""", allowed)
        page.click(f"[data-pack={topic}]")
        expect(page.locator("#packParts button")).to_have_count(2)
        for key in (topic, topic + "2"):
            page.click(f"[data-part={key}]")
            expect(page.locator(f"[data-part={key}]")).to_have_attribute("aria-pressed", "true")
            page.click("#viewWords")
            assert set(page.locator("#packList strong").all_text_contents()) == set(packs[key])
            page.click("#acceptPack")
            for mode in ("pictures", "spelling"):
                page.click(f"[data-play={mode}]")
                page.wait_for_url(f"**#{mode}-{key}")
                expect(page.locator("#playing")).to_be_visible()
                attempt = page.evaluate(f'state.miniGames.records["{mode}:{key}"].round')
                assert set(attempt["plan"]) == set(packs[key])
                if mode == "pictures":
                    deck = attempt["board"] + attempt["reserve"]
                    assert len(set(deck)) == 18 and set(deck) <= set(allowed)
                page.click("a.roundIcon")
    page.click("[data-pack=city]")
    expect(page.locator("[data-part=city2]")).to_have_attribute("aria-pressed", "true")
    page.click("[data-part=city]")
    page.click("#viewWords")
    assert set(page.locator("#packList strong").all_text_contents()) == set(city)
    page.click("#acceptPack")
    page.click("[data-play=pictures]")
    expect(page.locator("#pictures .picture")).to_have_count(9)
    record = 'state.miniGames.records["pictures:city"]'
    first = page.evaluate(record + ".round")
    target = first["plan"][0]
    index = first["board"].index(target)
    page.locator(".picture").nth((index + 1) % 9).click()
    expect(page.locator(".wrongName")).to_be_visible()
    page.click("#showClue")
    page.keyboard.press(str(index + 1))
    expect(page.locator("#playIndex")).to_have_text("Слово 2 из 10")
    second = page.evaluate(record + ".round")
    assert [i for i in range(9) if first["board"][i] != second["board"][i]] == [index]
    page.click("a.roundIcon")
    page.click("[data-pack=daily]")
    page.click("[data-play=pictures]")
    expect(page.locator("#playIndex")).to_have_text("Слово 1 из 10")
    page.click("a.roundIcon")
    page.click("[data-pack=city]")
    page.reload()
    expect(page.locator("[data-play=pictures]")).to_contain_text("Продолжить · 1 из 10")
    page.click("[data-play=pictures]")
    expect(page.locator("#noun")).to_have_text(second["plan"][1])
    assert page.evaluate(record + ".round") == second

    # Pagehide flushes the pending answer, just as when leaving during feedback.
    def finish_pictures():
        page.evaluate("""() => {
          const data = state.miniGames;
          const pack = data.selection === 'custom' ? data.custom.join(',') : data.selection;
          const r = data.records['pictures:' + pack].round;
          const seen = new Set([...r.board, ...r.done.map(a => a.word)]);
          if (seen.size !== 9 + r.done.length) throw Error('Reused picture on resume');
          for (let i = 0; i < 10 && !byId('playing').hidden; i++) {
            const before = r.board.slice();
            const index = before.indexOf(byId('noun').textContent);
            byId('pictures').children[index].click();
            window.dispatchEvent(new Event('pagehide'));
            if (byId('playing').hidden) break;
            if (seen.has(r.board[index]) || before.some((w,j) => j !== index && w !== r.board[j]))
              throw Error('Replacement is not fresh or another tile changed');
            seen.add(r.board[index]);
          }
        }""")
        expect(page.locator("#summaryGame")).to_be_visible()

    finish_pictures()
    expect(page.locator("#summaryGame")).to_contain_text("9 из 10 с первой попытки")
    page.click("#weaks")
    expect(page.locator("#noun")).to_have_text(target)
    finish_pictures()
    assert page.evaluate(record + ".weak") == []
    assert page.evaluate(record + ".best") == 9
    page.click(".toHub")
    page.click("[data-pack=mixed]")
    page.click("[data-play=pictures]")
    expect(page.locator("#pictureGame")).to_be_visible()
    plan = 'state.miniGames.records["pictures:mixed"].round.plan'
    cycle = []
    for i in range(len(mixed) // 10):
        if i:
            page.click("#again")
        cycle.extend(page.evaluate(plan))
        finish_pictures()
    assert sorted(cycle) == sorted(mixed)

    page.click("a.roundIcon")
    page.click("[data-pack=custom]")
    boxes = page.locator("#packList input")
    expect(boxes).to_have_count(120)
    for i in range(10):
        boxes.nth(i).evaluate("box => box.click()")
    expect(boxes.nth(10)).to_be_disabled()
    page.click("#clearPack")
    expect(page.locator("#acceptPack")).to_be_disabled()
    page.fill("#packSearch", "unknown")
    expect(page.locator("#noPackMatches")).to_be_visible()
    for query, word in (("carriage", "carriage"), ("КЛЕН", "maple"), ("бинт", "bandage")):
        page.fill("#packSearch", query)
        expect(page.locator("#packList input:visible")).to_have_count(1)
        page.locator(f'#packList input[value="{word}"]').check()
    page.click("#acceptPack")
    expect(page.locator("#roundInfo")).to_have_text("3 слова за раунд")
    page.click("[data-play=spelling]")
    field = page.locator("#spellInput")
    expect(field).to_be_visible()
    custom = 'state.miniGames.records["spelling:bandage,carriage,maple"]'
    words = page.evaluate(custom + ".round.plan")
    assert sorted(words) == ["bandage", "carriage", "maple"]
    field.fill("wrong")
    field.press("Enter")
    expect(field).to_have_attribute("aria-invalid", "true")
    page.click("#showClue")
    expect(page.locator("#message")).to_have_text(words[0][0] + " _" * (len(words[0]) - 1))
    field.fill(words[0].upper())
    page.click("#spellCheck")
    page.reload()
    expect(page.locator("#playIndex")).to_have_text("Слово 2 из 3")
    page.click("#spellSkip")
    expect(field).to_have_value(words[1])
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    field.fill(words[2])
    field.press("Enter")
    expect(page.locator("#summaryGame")).to_contain_text("1 из 3 с первой попытки")
    page.click("#weaks")
    assert set(page.evaluate(custom + ".round.plan")) == set(words[:2])
    page.click("a.roundIcon")
    page.click("[data-play=pictures]")
    finish_pictures()

    # Existing 60-word saves may contain distractors from unrelated topics.
    page.evaluate("""() => {
      const data = state.miniGames;
      delete data.thematicDecks;
      data.freshPictures = true;
      const r = data.records['pictures:food'].round;
      r.board = [...r.plan.slice(0,5), ...gamePacks.animals.words.slice(0,4)];
      r.reserve = [...r.plan.slice(5), ...gamePacks.animals.words.slice(4,8)];
      data.records['pictures:mixed'].remaining = gamePacks.food.words;
      save();
    }""")
    page.reload()
    page.goto(url + "#pictures-food")
    expect(page.locator("#pictureGame")).to_be_visible()
    saved = page.evaluate('state.miniGames.records["pictures:food"].round')
    assert set(saved["board"] + saved["reserve"]) <= set(packs["food"] + packs["food2"])
    assert page.evaluate('state.miniGames.records["pictures:mixed"].remaining.length') == 70
    finish_pictures()

    # Simulate the old ten-picture deck after two answers, with a mistake on a recycled tile.
    page.evaluate("""() => {
      const data = state.miniGames;
      delete data.freshPictures;
      delete data.thematicDecks;
      const [a,b,...rest] = gamePacks.city.words;
      data.records['pictures:city'].round = {
        plan: gamePacks.city.words, board: [a,...rest], reserve: [b], wrong: [0],
        done: [{word:a,clean:true},{word:b,clean:true}], streak:0, longest:2, clue:false, retry:false
      };
      data.records['pictures:mixed'].remaining = gamePacks.daily.words;
      save();
    }""")
    page.reload()
    page.goto(url + "#pictures-city")
    expect(page.locator("#noun")).to_have_text(city[2])
    assert len(page.evaluate(record + ".round.reserve")) == 7
    assert set(page.evaluate('state.miniGames.records["pictures:mixed"].remaining')) == set(packs["daily"] + GAME_NOUNS)
    finish_pictures()
    expect(page.locator("#summaryGame")).to_contain_text("9 из 10 с первой попытки")
    page.click('#playTabs a[href="#"]')
    expect(page.locator("#catalog")).to_be_visible()
    assert page.evaluate(course) == progress
    assert not errors, errors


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
        verify_minigames(context, url, errors)
        verify_resume_and_cards(context, url, errors)
        context.close()
        context = browser.new_context(offline=True)
        context.route("**/*", serve)
        verify_switching(context, url, errors)
        verify_completion(context, url, errors)
        context.close()
        context = browser.new_context(offline=True, timezone_id="UTC")
        context.route("**/*", serve)
        verify_daily_review(context, url, errors)
        context.close()
        context = browser.new_context(offline=True, viewport={"width": 390, "height": 844})
        context.route("**/*", serve)
        verify_a1(context, url, errors)
        context.close()
        context = browser.new_context(offline=True, viewport={"width": 390, "height": 844})
        context.route("**/*", serve)
        verify_b2(context, url, errors)
        context.close()
        context = browser.new_context(offline=True, viewport={"width": 390, "height": 844})
        context.route("**/*", serve)
        verify_a2(context, url, errors)
        # Use a fresh storage partition for the mobile default.
        context.close()
        context = browser.new_context(offline=True, viewport={"width": 390, "height": 844})
        context.route("**/*", serve)
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        verify_vocabulary(page)
        verify_catalog_pages(page)
        for index in range(LESSON_COUNT):
            print(f"Lesson {index+1}/{LESSON_COUNT}", flush=True)
            verify_lesson(page, index)
            if (index + 2) % LESSONS_PER_PAGE == 0:
                expect(page.locator("#seriesCount")).to_have_text("5 из 6 пройдено")
                expect(page.locator("#startCheckpoint")).to_be_hidden()
            if (index + 1) % LESSONS_PER_PAGE == 0:
                verify_checkpoint(page, (index + 1) // LESSONS_PER_PAGE)
            assert not errors, errors
        page.locator("#find").click()
        page.locator("input[type=search]").fill("несмотря на")
        expect(page.locator(".tile")).to_have_count(1)
        expect(page.locator(".openBlock")).to_have_attribute("data-block", "3")
        page.locator("#find").click()
        expect(page.locator(".tile")).to_have_count(LESSONS_PER_PAGE)
        verify_legacy_checkpoint(page)
        page.locator("#helpButton").click()
        expect(page.locator("#freeMode")).to_be_visible()
        assert not errors, errors
        browser.close()
        print(f"All {sum(len(v) for v in VOCABULARY.values()) // 10} lessons passed offline.")


if __name__ == "__main__":
    main()
