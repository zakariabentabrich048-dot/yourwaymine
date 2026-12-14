import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({ headless: true });
try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await mkdir('screenshots', { recursive: true });
    const base = 'http://localhost:3000/#';
    async function capture(route, name, ready) {
        await page.goto(base + route);
        await page.getByText(ready, { exact: false }).first().waitFor({ timeout: 15000 });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: 'screenshots/' + name + '.png', animations: 'disabled' });
    }
    await capture('/', '01-home', 'Same direction.');
    await capture('/search', '02-search', 'Search');
    await page.goto(base + '/login');
    await page.locator('input[name=email]').fill('sara@example.com');
    await page.locator('input[name=password]').fill('Demo1234!');
    await page.getByRole('button', { name: 'Log in', exact: true }).click();
    await page.waitForURL('**/#/dashboard');
    await page.screenshot({ path: 'screenshots/03-member-dashboard.png', animations: 'disabled' });
    await page.goto(base + '/reservations');
    await page.getByText('Reservations', { exact: false }).first().waitFor();
    await page.screenshot({ path: 'screenshots/04-reservations.png', animations: 'disabled' });
    if (errors.length) throw new Error(errors.join('\n'));
} finally {
    await browser.close();
}
