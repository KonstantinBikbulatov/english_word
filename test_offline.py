"""Run with python3 test_offline.py after build.py. Requires Playwright and Chromium."""
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright


def verify_lesson(page, index):
    page.locator(f'[data-block="{index}"]').click()
    expect(page.locator("#wordList tbody .sound")).to_have_count(10)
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
    for mode in ["pair", "combination", "sentence", "description", "chain"]:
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
            if mode in ("sentence", "description", "combination"):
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
        expect(page.locator("#lines path")).to_have_count(size * (2 if mode == "chain" else 1))
        page.locator("#advance").click()

        if mode == "pair":
            expect(page.locator("#activityTitle")).to_have_text("История")
            highlighted = page.locator(".story-word").all_text_contents()
            assert {word.lower() for word in highlighted} == {row[0] for row in words}
            page.locator(".story-word").first.click()
            expect(page.locator(".story-meaning")).to_be_visible()
            page.locator("#translateStory").click()
            expect(page.locator(".story-russian").first).to_be_visible()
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
    for _ in range(10):
        prompt = page.locator("#recall label").inner_text()
        page.locator("#answer").fill(answers.pop(prompt))
        page.locator("#answer").press("Enter")
        if answers:
            page.locator("#continueExam").click()
    expect(page.locator("#exam")).to_contain_text("9 из 10")
    expect(page.locator("#stepLabel")).to_have_text("Шаг 9 из 9 · 100%")
    page.locator("#openSheet").click()
    expect(page.locator("#sheet .complete")).to_have_count(9)
    page.locator('#sheet [data-stage="pair"]').click()
    expect(page.locator("#stepLabel")).to_have_text("Шаг 2 из 9 · 100%")
    page.locator("#allBlocks").click()
    expect(page.locator('.tile .mark[aria-pressed="true"]')).to_have_count(index + 1)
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
    page.locator('[data-stage="chain"]').click()
    page.locator('#roundSize [data-size="10"]').click()
    for column in [0, 1]:
        page.locator(f'.card[data-column="{column}"][data-id="9"]').click()
    page.locator('#roundSize [data-size="5"]').click()
    page.reload()
    expect(page.locator(".card")).to_have_count(15)
    expect(page.locator("#lines .pending")).to_have_count(1)
    page.locator('.card[data-column="2"][data-id="9"]').click()
    page.locator('#roundSize [data-size="10"]').click()
    expect(page.locator(".card")).to_have_count(30)
    expect(page.locator("#count")).to_have_text("1 / 10")
    expect(page.locator("#lines path")).to_have_count(2)

    # More than five unfinished chains must survive both rounds, in any order.
    def connect(word, *columns):
        for column in columns:
            page.locator(f'.card[data-column="{column}"][data-id="{word}"]').click()

    for word in range(8):
        connect(word, 0, 1)
    page.locator('#roundSize [data-size="5"]').click()
    expect(page.locator("#lines .pending")).to_have_count(4)
    for word in [7, 6, 5, 4]:
        connect(word, 1, 2)
    expect(page.locator("#roundLabel")).to_have_text("Раунд 2 из 2")
    page.reload()
    expect(page.locator("#lines .pending")).to_have_count(4)
    for word in range(4):
        connect(word, 1, 2)
    connect(8, 0, 1, 2)
    expect(page.locator("#count")).to_have_text("10 / 10")
    expect(page.locator("#advance")).to_be_visible()
    page.locator("#dismiss").click()
    expect(page.locator('[data-stage="chain"]')).to_have_class("complete")
    page.locator("#repeat").click()
    expect(page.locator('[data-stage="chain"]')).to_have_class("complete")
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
        # Use a fresh storage partition for the mobile default.
        context.close()
        context = browser.new_context(offline=True, viewport={"width": 390, "height": 844})
        context.route("**/*", serve)
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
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
        assert not errors, errors
        browser.close()
        print("All six lessons passed offline.")


if __name__ == "__main__":
    main()
