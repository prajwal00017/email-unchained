const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/templates', { waitUntil: 'networkidle2' });
  
  // Click chatbot
  await page.click('button.fixed.bottom-6');
  await page.waitForSelector('input[placeholder="Say something..."]');
  
  // Type and send
  await page.type('input[placeholder="Say something..."]', 'hello');
  await page.click('button[type="submit"]');
  
  // Wait a few seconds for response
  await new Promise(r => setTimeout(r, 4000));
  
  // Capture HTML of the chat window
  const html = await page.$eval('.fixed.bottom-24', el => el.innerHTML);
  console.log(html);
  
  await browser.close();
})();
