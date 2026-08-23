import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  await page.goto('https://fitus-app.vercel.app/login?redirectTo=%2Fcoach');
  await page.waitForTimeout(2000);
  
  const content = await page.content();
  console.log(content.substring(0, 1000));
  console.log("...");
  console.log(content.substring(content.length - 1000));
  
  await browser.close();
})();
