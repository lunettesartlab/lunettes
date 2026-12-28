// Makes the card PDFs and the preview. Needs: @fontsource/lato @fontsource/playfair-display qrcode playwright
// Run from a folder that has those packages: node /path/to/question-cards/build.js
const fs = require('fs'), path = require('path');
const req = require('module').createRequire(process.cwd() + '/');
const QR = req('qrcode');
let chromium; try { ({ chromium } = req('playwright')); } catch { ({ chromium } = require('playwright')); }
const font = (p, f) => 'data:font/woff2;base64,' + fs.readFileSync(`node_modules/@fontsource/${p}/files/${f}`).toString('base64');
const cards = [
  ['comfort', 'Comfort', 'Where do your glasses bother you?', ['On my nose', 'Behind my ears', 'On my cheeks when I smile', 'They keep sliding down', "They don't. They feel fine."]],
  ['off', 'Everyday wear', 'When do you take your glasses off?', ['To read my phone', 'At the computer', 'After a few hours', 'When they start to hurt', 'Only when I go to bed']],
  ['screen', 'Screen time', 'What do you do to see your screen?', ['Lift my chin', 'Lean in', 'Swap to another pair', 'Make the text bigger', 'Nothing. I just look at it.']],
  ['drawer', 'The spare pair', 'Why is that old pair still in the drawer?', ["It's broken", 'The script is out of date', 'It never felt right', "I don't like it on me any more", "I can't bring myself to throw it out"]],
  ['change', 'Your frame', 'What would you change about your glasses?', ['The colour', 'The size', 'The weight', 'How they sit on my face', 'Nothing. I want another pair just like them.']],
];
const url = id => `https://lunettesartlab.com/pages/find-your-fit?utm_source=studio&utm_medium=card&utm_campaign=question_cards&utm_content=${id}`;
(async () => {
  const sides = [];
  for (const [id, label, q, opts] of cards) {
    const qr = await QR.toString(url(id), { type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: { dark: '#1C3752', light: '#FFFDF8' } });
    sides.push(`<section class="s f"><div class="in"><p class="l">${label}</p><i></i><h1>${q}</h1><ul>${opts.map(o => `<li><b></b>${o}</li>`).join('')}</ul><p class="w">Something else?</p><div class="ln"></div><div class="ln"></div><p class="n">Lunettes Art Lab</p></div></section>`);
    sides.push(`<section class="s k"><div class="in"><p class="l">Tick what sounds like you</p><i></i><h1>Show us this card</h1><p class="t">Bring it in with the glasses you wear most. We'll start from your answer.</p><div class="q">${qr}</div><p class="t c">Want to start at home? Scan for a short quiz that suggests which service to book.</p><p class="a">249 Riley Street, Surry Hills NSW 2010<br>Mon to Fri 10am to 6pm. Sat and Sun 10am to 4pm.<br>(02) 8385 4996</p></div></section>`);
  }
  const css = b => `
@font-face{font-family:P;src:url(${font('playfair-display', 'playfair-display-latin-400-normal.woff2')})}
@font-face{font-family:L;font-weight:400;src:url(${font('lato', 'lato-latin-400-normal.woff2')})}
@font-face{font-family:L;font-weight:700;src:url(${font('lato', 'lato-latin-700-normal.woff2')})}
*{box-sizing:border-box;margin:0;padding:0}@page{size:${105 + 2 * b}mm ${148 + 2 * b}mm;margin:0}
body{font:400 11pt/1.5 L;color:#1C3752;-webkit-print-color-adjust:exact}
.s{width:${105 + 2 * b}mm;height:${148 + 2 * b}mm;padding:${b}mm;overflow:hidden;break-after:page}.s:last-child{break-after:auto}
.in{width:105mm;height:148mm;padding:10mm;display:flex;flex-direction:column}
.f{background:#F5EFE4}.k{background:#1C3752;color:#fff}
.l{font:700 8pt/1.4 L;letter-spacing:.16em;text-transform:uppercase}.k .l{color:#E2C26A}
i{display:block;width:12mm;height:.6mm;background:#CDB98A;margin:3mm 0 4mm}
h1{font:400 19pt/1.2 P;letter-spacing:.03em;text-transform:uppercase}
ul{list-style:none;margin-top:6mm}li{display:flex;align-items:center;gap:3.5mm;padding:1.5mm 0}
li b{flex:none;width:4.5mm;height:4.5mm;border:.35mm solid #1C3752;background:#FFFDF8}
.w{margin-top:4mm}.ln{height:7mm;border-bottom:.25mm solid #CDB98A}
.n{margin-top:auto;font:700 8pt/1.4 L;letter-spacing:.16em;text-transform:uppercase}
.k .t{margin-top:4mm}.q{width:36mm;margin:6mm 0 0}.q svg{display:block}.a{margin-top:auto;font-size:9pt}`;
  const out = __dirname, html = b => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Lunettes Art Lab question cards</title><style>${css(b)}</style>${sides.join('')}</html>`;
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 2100, height: 1200 }, deviceScaleFactor: 2 });
  for (const [b, name] of [[0, 'cards-a6.pdf'], [3, 'cards-a6-print-3mm-bleed.pdf']]) {
    await pg.setContent(html(b)); await pg.evaluate(() => document.fonts.ready);
    const over = await pg.$$eval('.in', e => e.filter(x => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1).length);
    if (over) throw new Error(over + ' sides overflow');
    await pg.pdf({ path: path.join(out, name), preferCSSPageSize: true, printBackground: true });
  }
  await pg.setContent(html(0) + '<style>body{display:grid;grid-template-columns:repeat(5,105mm);gap:6mm;padding:6mm;background:#fff;width:max-content}.f{grid-row:1}.k{grid-row:2}</style>');
  await pg.evaluate(() => document.fonts.ready);
  await pg.locator('body').screenshot({ path: path.join(out, 'preview.png') });
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
