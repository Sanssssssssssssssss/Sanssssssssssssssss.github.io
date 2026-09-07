module.exports = async (page) => {
  const base = 'http://127.0.0.1:8792';
  const check = (condition, message) => { if (!condition) throw new Error(message); };
  const ready = async () => {
    await page.waitForSelector('.project, #project-detail h1');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(async () => { await Promise.all([...document.images].filter(image => image.offsetParent && image.src).map(image => image.decode().catch(() => {}))); });
  };
  const report = { viewports: [], details: [], interactions: [] };
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const language of ['zh', 'en']) {
    for (const width of [320, 390, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
      await page.goto(`${base}/?lang=${language}`);
      await ready();
      const metrics = await page.evaluate(() => ({
        width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
        mediaY: document.querySelector('.project-image').getBoundingClientRect().top,
        count: document.querySelectorAll('.project').length,
        visible: [...document.querySelectorAll('.project')].filter(item => !item.hidden).length,
        broken: [...document.images].filter(image => image.offsetParent && image.src && (!image.complete || !image.naturalWidth)).map(image => image.src),
        stars: [...document.querySelectorAll('.project')].map(item => Number(item.dataset.stars)),
        navOverflow: document.querySelector('.site-header').scrollWidth > document.querySelector('.site-header').clientWidth
      }));
      check(metrics.width === metrics.scrollWidth && !metrics.navOverflow, `Overflow at ${language}/${width}: ${JSON.stringify(metrics)}`);
      check(metrics.count === 18 && metrics.visible === 8, 'Project visibility failed');
      check(!metrics.broken.length, `Broken images: ${metrics.broken}`);
      check(metrics.stars.every((star, i) => !i || star <= metrics.stars[i - 1]), 'Star ordering failed');
      if (width < 600) check(metrics.mediaY <= 500, 'Projects too low on mobile');
      report.viewports.push({ language, ...metrics });
      if ([390, 1440].includes(width)) await page.screenshot({ path: `rebuild-${language}-${width}.png`, fullPage: true });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/?lang=en`);
  await ready();
  await page.locator('#more-projects').click();
  check(await page.locator('.project:visible').count() === 18, 'Expand projects');
  await page.locator('#more-projects').click();
  check(await page.locator('.project:visible').count() === 8, 'Collapse projects');
  await page.locator('#more-photos').click();
  check(await page.locator('.photo-tile:visible').count() === 30, 'Expand photos');
  for (const image of await page.locator('.photo-tile img').all()) {
    await image.evaluate(element => { element.loading = 'eager'; });
    await image.evaluate(element => element.decode());
    check(await image.evaluate(element => element.naturalWidth > 0), 'Gallery image did not decode');
  }
  await page.locator('.photo-tile').first().click();
  check(await page.locator('#photo-dialog').evaluate(dialog => dialog.open), 'Open dialog');
  const firstImage = await page.locator('#dialog-image').getAttribute('src');
  await page.keyboard.press('ArrowRight');
  check(await page.locator('#dialog-image').getAttribute('src') !== firstImage, 'Next photograph');
  await page.keyboard.press('ArrowLeft');
  check(await page.locator('#dialog-image').getAttribute('src') === firstImage, 'Previous photograph');
  await page.keyboard.press('ArrowLeft');
  check((await page.locator('#dialog-position').textContent()).includes('30 of 30'), 'Wrap previous photograph');
  await page.keyboard.press('ArrowRight');
  await page.locator('#dialog-image').evaluate(image => image.decode());
  await page.screenshot({ path: 'rebuild-lightbox-mobile.png' });
  await page.keyboard.press('Escape');
  check(!await page.locator('#photo-dialog').evaluate(dialog => dialog.open), 'Escape closes dialog');
  check(await page.locator('.photo-tile').first().evaluate(button => button === document.activeElement), 'Dialog restores focus');
  await page.locator('#more-photos').click();
  check(await page.locator('.photo-tile:visible').count() === 3, 'Collapse photos');
  report.interactions.push('Project expansion/collapse', '30-photo expansion/collapse', 'Dialog open/next/previous/wrap/Escape/focus restore');
  const projects = await page.evaluate(async () => (await (await fetch('assets/content.json')).json()).projects);
  for (const project of projects) {
    for (const language of ['zh', 'en']) {
      await page.goto(`${base}/project.html?project=${encodeURIComponent(project.repo)}&lang=${language}`);
      await ready();
      const valid = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth, broken: [...document.querySelectorAll('#project-detail img')].filter(image => !image.complete || !image.naturalWidth).length }));
      check(!valid.overflow && !valid.broken, `Detail failed: ${project.repo}/${language}`);
      check(await page.locator('h1').textContent() === project[language].title, 'Wrong detail title');
      report.details.push(`${project.repo}/${language}`);
      if (project.repo === 'KeySight-Oscilloscope-Automation-Software' && language === 'en') await page.screenshot({ path: 'rebuild-detail-mobile.png', fullPage: true });
    }
  }
  await page.goto(`${base}/project.html?project=missing&lang=en`);
  await ready();
  check(await page.locator('h1').textContent() === 'Project not found', 'Unknown project state');
  await page.goto(`${base}/project.html?project=ecg_sqi_fusion&lang=zh`);
  await ready();
  await page.locator('[data-language="en"]').click();
  await ready();
  check(new URL(page.url()).searchParams.get('project') === 'ecg_sqi_fusion', 'Language switch lost project');
  check(await page.locator('html').getAttribute('lang') === 'en', 'Language switch failed');
  const original = page.locator('#project-detail figure > a');
  check(await original.getAttribute('title') === 'View full-size image', 'Original image link label');
  check((await original.getAttribute('href')).endsWith('ecg-model-comparison.png'), 'Original image target');
  await page.route('**/assets/content.json', route => route.fulfill({ status: 503, body: 'Unavailable' }));
  for (const path of ['/?lang=en', '/project.html?project=ecg_sqi_fusion&lang=en']) {
    await page.goto(base + path);
    await page.waitForFunction(() => document.querySelector('#project-status button'));
    check(await page.locator('html').getAttribute('lang') === 'en', 'Failure shell language');
    check(await page.locator('[data-i18n="navWork"]').textContent() === 'Work', 'Failure navigation translation');
    check(await page.locator('#project-status button').textContent() === 'Try again', 'Failure retry control');
  }
  await page.unroute('**/assets/content.json');
  await page.locator('#project-status button').click();
  await ready();
  check(await page.locator('h1').textContent() === 'ECG SQI Fusion', 'Retry recovery');
  report.interactions.push('All 30 photographs decoded', 'Source image link', 'English failure shell and retry recovery');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/?lang=zh`);
  await ready();
  check(await page.locator('.project:visible').count() === 8, 'Reduced motion hides content');
  check(!errors.length, `JavaScript errors: ${errors.join(', ')}`);
  await page.evaluate(value => { window.__qa = value; }, report);
  return report;
}
