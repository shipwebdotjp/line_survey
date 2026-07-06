import asyncio
from playwright.async_api import async_playwright
import os

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()

        async def capture(name, path):
            # Light Mode
            context_light = await browser.new_context(color_scheme='light')
            page_light = await context_light.new_page()
            await page_light.goto(f'http://localhost:5173{path}')
            await asyncio.sleep(2)
            await page_light.screenshot(path=f'/home/jules/verification/screenshots/v2_{name}_light.png')
            await context_light.close()

            # Dark Mode
            context_dark = await browser.new_context(color_scheme='dark')
            page_dark = await context_dark.new_page()
            await page_dark.goto(f'http://localhost:5173{path}')
            await asyncio.sleep(2)
            await page_dark.screenshot(path=f'/home/jules/verification/screenshots/v2_{name}_dark.png')
            await context_dark.close()

        await capture('home', '/')
        await capture('privacy', '/privacy-policy')

        await browser.close()

if __name__ == '__main__':
    os.makedirs('/home/jules/verification/screenshots', exist_ok=True)
    asyncio.run(run())
