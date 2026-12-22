"""Check the built Pages site in an isolated browser with no network access."""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def check(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 780}, offline=True)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    files = Path(__file__).resolve().parents[2] / "docs"

    def respond(route):
        prefix = "https://example.test/shopkart/"
        assert route.request.url.startswith(prefix)
        path = (files / (route.request.url[len(prefix):] or "index.html")).resolve()
        assert files in path.parents
        route.fulfill(path=path)

    page.route("**/*", respond)
    page.goto("https://example.test/shopkart/")
    cards = page.get_by_role("article")
    expect(cards).to_have_count(6)
    page.get_by_label("Category").select_option("Desk")
    page.get_by_label("Sort products").select_option("price_asc")
    expect(cards).to_have_count(3)
    expect(cards.first).to_contain_text("Arc mouse")
    page.get_by_label("Add Arc mouse").press("Enter")
    expect(page.get_by_label("Remove Arc mouse")).to_be_focused()
    expect(page.get_by_text("Kit (1) · ₹699")).to_be_visible()
    query = page.get_by_label("Search products")
    query.fill("[" * 100)
    expect(page.get_by_text("No Products Found")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.get_by_text("Clear All Filters").click()
    expect(cards).to_have_count(6)
    query.fill("pUlSe+")
    expect(cards).to_have_count(1)
    page.get_by_label("Add Pulse+ speaker").click()
    expect(page.get_by_text("Kit (2) · ₹1,698")).to_be_visible()
    page.get_by_text("Reset kit").click()
    expect(page.get_by_text("Reset kit")).to_be_disabled()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        for width in (320, 390, 1280):
            check(browser, width)
            print("Passed", width)
        browser.close()
