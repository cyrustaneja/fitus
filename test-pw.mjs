import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  await page.goto('https://fitus-app.vercel.app/login?redirectTo=%2Fcoach');
  await page.waitForTimeout(3000);
  
  await page.fill('input[placeholder="e.g. admin or Sarah"]', 'admin');
  await page.fill('input[placeholder="e.g. admin123 or SARAH01"]', 'admin123');
  await page.click('button[type="submit"]');
  
  await page.waitForTimeout(4000);
  
  const apiRes = await page.evaluate(async () => {
    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Hello' })
      });
      return { status: res.status, body: await res.text() };
    } catch(e) {
      return { error: e.message };
    }
  });
  
  console.log("API Response from browser context:", apiRes);
  await browser.close();
})();
