from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        # Login
        page.goto("http://localhost:3000/auth/signin")
        page.fill("input[type='email']", "demo@example.com")
        page.click("button[type='submit']")

        page.wait_for_url("http://localhost:3000/")
        page.screenshot(path="verification/dashboard.png")
        print("Dashboard screenshot taken")

        # Fitness
        page.goto("http://localhost:3000/fitness")
        page.wait_for_selector("h1:has-text('Fitness')")
        page.screenshot(path="verification/fitness.png")
        print("Fitness screenshot taken")

        # Finance
        page.goto("http://localhost:3000/finance")
        page.wait_for_selector("h1:has-text('Finance')")
        page.screenshot(path="verification/finance.png")
        print("Finance screenshot taken")

        browser.close()

if __name__ == "__main__":
    run()
