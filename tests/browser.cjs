const { mkdirSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const run = require('./browser-flows.cjs');
mkdirSync(resolve(__dirname, '../output'), { recursive: true });
process.chdir(resolve(__dirname, '../output'));
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM });
  try {
    const report = await run(await browser.newPage());
    writeFileSync('rebuild-qa.json', JSON.stringify(report, null, 2));
    console.log(`PASS: ${report.viewports.length} bilingual viewports, ${report.details.length} project-detail views, gallery, keyboard, routing and reduced-motion checks.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
