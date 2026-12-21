// Optional browser smoke test. Run with Playwright installed after building.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const url = process.argv[2] || pathToFileURL('site-dist/index.html').href;

(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [1280, 375, 320]) {
      const page = await browser.newPage({viewport:{width,height:920}});
      const errors = [];
      page.on('pageerror', e => errors.push(e));
      await page.goto(url);
      const read = selector => page.locator(selector).innerText();
      assert.equal(await read('h1'), 'GPS ticket triage');
      await page.evaluate(() => window.testMarker = true);
      for (let i = 0; i < 3; i++) {
        const button = page.locator('#tickets button').nth(i);
        await button.click();
        for (const lang of ['en','pt','en']) {
          await page.click('#' + lang);
          const pt = lang === 'pt';
          assert.equal(page.url(), url);
          assert(await page.evaluate(() => window.testMarker));
          assert.equal(await page.getAttribute('html','lang'), pt ? 'pt-BR' : 'en');
          assert.equal(await button.getAttribute('aria-pressed'), 'true');
          assert.equal(await read('#status'), (pt ?
            ['Abaixo do limiar','Atividade elevada','Sem dados para avaliar'] :
            ['Below threshold','Elevated activity','No data to assess'])[i]);
          assert.equal(await read('#kp'), ['0.33','5.00','—'][i].replace('.', pt ? ',' : '.'));
          assert.equal(await read('#count'), ['6 / 8','8 / 8','—'][i]);
          assert.equal(await page.locator('#bars .on').count(), [6,8,0][i]);
          assert(!(await read('body')).includes(pt ? 'GPS ticket triage' : 'Triagem de chamados'));
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          if (!i && (width === 1280 || width === 375) && pt === (width === 375))
            await page.screenshot({path:'local/' + width + '.png',fullPage:true});
        }
      }
      assert.deepEqual(errors, []);
      console.log(width, 'OK', page.url());
      await page.close();
    }
  } finally { await browser.close(); }
})();
