"""Run with python3 test_offline.py after build.py. Requires Playwright and Chromium."""
from pathlib import Path
from shutil import which

from playwright.sync_api import expect, sync_playwright


def verify_lesson(page, index):
    page.locator(f'[data-block="{index}"]').click()
    expect(page.locator("dialog[open] tbody .sound")).to_have_count(10)
    page.locator("#backToGame").click()
    words = page.evaluate("lessons[state.block].words")
    assert len({row[0] for row in words}) == 10

    for mode in ["pair", "chain", "sentence", "description", "combination"]:
        assert page.evaluate("state.mode") == mode
        page.evaluate("""() => {
          for (let id = 0; id < 10; id++) {
            for (const card of document.querySelectorAll('.card[data-id="' + id + '"]')) {
              card.click();
            }
          }
        }""")
        expect(page.locator("#lines path")).to_have_count(20 if mode == "chain" else 10)
        page.locator("#advance").click()

    highlighted = page.locator(".story-word").all_text_contents()
    assert {word.lower() for word in highlighted} == {row[0] for row in words}
    page.locator(".story-word").first.click()
    expect(page.locator(".story-meaning")).to_be_visible()
    page.locator("#translateStory").click()
    expect(page.locator(".story-russian").first).to_be_visible()
    page.locator("#startDialogue").click()
    for turn in page.evaluate("lessons[state.block].dialogue"):
        page.get_by_text(turn["answer"], exact=True).click()
        page.locator("#storyNext").click()
    expect(page.locator("#conversation")).to_contain_text("Диалог завершён")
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
    expect(page.locator("#details")).to_contain_text("9 из 10")
    page.locator("#dismiss").click()
    page.locator("#allBlocks").click()
    expect(page.locator('.tile .mark[aria-pressed="true"]')).to_have_count(index + 1)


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
        assert not errors, errors
        browser.close()
        print("All six lessons passed offline.")


if __name__ == "__main__":
    main()
