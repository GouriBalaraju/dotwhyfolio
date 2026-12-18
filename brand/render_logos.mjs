import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '/Users/sekharmaaram/lemo-opuscar/node_modules/playwright-core/index.mjs';
import { EXE, ARGS } from '/Users/sekharmaaram/lemo-opuscar/core/render/browser.mjs';

const BRAND_DIR = '/Users/sekharmaaram/.gemini/antigravity/scratch/curio-telugu-studio/brand';

function dpHtml(dark) {
  const bg = dark ? '#1E2B3E' : '#FAF8F4';
  const grid = dark ? 'rgba(255,255,255,0.05)' : 'rgba(30,43,62,0.06)';
  const cardBg = dark ? '#FAF8F4' : '#1E2B3E';
  const foldBg = dark ? '#E6E0CE' : '#2C3F59';
  const strokeQ = dark ? '#1E2B3E' : '#FAF8F4';
  const dotBg = dark ? '#1E2B3E' : '#FAF8F4';
  const textMain = dark ? '#FFFFFF' : '#1E2B3E';
  const textWhy = dark ? '#FBBF24' : '#D91E2A';
  const textSub = dark ? '#9FB0C7' : '#5A554C';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0;box-sizing:border-box;}
    body{width:1080px;height:1080px;overflow:hidden;background:${bg};
      font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;position:relative;}
  </style></head><body><canvas id="c" width="1080" height="1080"></canvas><script>
    const c=document.getElementById('c'), ctx=c.getContext('2d');
    ctx.fillStyle='${bg}'; ctx.fillRect(0,0,1080,1080);
    // Blueprint subtle grid lines inside avatar
    ctx.strokeStyle='${grid}'; ctx.lineWidth=2;
    for(let i=90;i<1080;i+=90){
      ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,1080);ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(1080,i);ctx.stroke();
    }
    // Subtle outer guide ring (visual vignette, safely inside IG/YT circle crop)
    const rg = ctx.createRadialGradient(540,460,120,540,540,540);
    rg.addColorStop(0,'rgba(245,158,11,0.08)');
    rg.addColorStop(1,'rgba(0,0,0,0.16)');
    ctx.fillStyle=rg; ctx.fillRect(0,0,1080,1080);

    // Folio card mark centered upper-mid (y=210..590)
    ctx.save();
    ctx.shadowColor='rgba(0,0,0,0.22)'; ctx.shadowBlur=36; ctx.shadowOffsetY=14;
    ctx.beginPath();
    ctx.moveTo(395,188); ctx.lineTo(615,188); ctx.lineTo(705,278);
    ctx.lineTo(705,546); ctx.quadraticCurveTo(705,576,675,576);
    ctx.lineTo(395,576); ctx.quadraticCurveTo(365,576,365,546);
    ctx.lineTo(365,218); ctx.quadraticCurveTo(365,188,395,188);
    ctx.closePath();
    ctx.fillStyle='${cardBg}'; ctx.fill();
    ctx.restore();

    // Dog-ear fold
    ctx.beginPath();
    ctx.moveTo(615,188); ctx.lineTo(615,256); ctx.quadraticCurveTo(615,278,637,278);
    ctx.lineTo(705,278); ctx.closePath();
    ctx.fillStyle='${foldBg}'; ctx.fill();

    // Connecting dotted curve
    ctx.fillStyle='${dotBg}'; ctx.globalAlpha=0.28;
    ctx.beginPath(); ctx.arc(432,492,11,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    ctx.strokeStyle='#999180'; ctx.lineWidth=7; ctx.lineCap='round';
    ctx.setLineDash([12,12]);
    ctx.beginPath(); ctx.moveTo(450,490); ctx.quadraticCurveTo(476,488,492,482); ctx.stroke();
    ctx.setLineDash([]);

    // Geometric Question Mark Stem
    ctx.strokeStyle='${strokeQ}'; ctx.lineWidth=42; ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(476,304);
    ctx.bezierCurveTo(476,244,598,242,598,308);
    ctx.bezierCurveTo(598,354,536,366,536,412);
    ctx.stroke();

    // Signature Crimson Dot + Ring
    ctx.fillStyle='#D91E2A';
    ctx.beginPath(); ctx.arc(536,488,28,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#F59E0B'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.arc(536,488,40,0,Math.PI*2); ctx.stroke();

    // Wordmark inside circular safe radius (y=680)
    ctx.textBaseline='middle';
    ctx.font='800 92px -apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif';
    const w1=ctx.measureText('Dot').width;
    const w2=ctx.measureText('Why').width;
    ctx.font='600 92px -apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif';
    const w3=ctx.measureText('Folio').width;
    const tot = w1+w2+w3;
    let sx = 540 - tot/2;
    ctx.textAlign='left';
    ctx.font='800 92px -apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif';
    ctx.fillStyle='${textMain}'; ctx.fillText('Dot', sx, 686); sx+=w1;
    ctx.fillStyle='${textWhy}'; ctx.fillText('Why', sx, 686); sx+=w2;
    ctx.font='600 92px -apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif';
    ctx.fillStyle='${textMain}'; ctx.fillText('Folio', sx, 686);

    // Handle subtitle inside circle safe radius (y=770)
    ctx.textAlign='center';
    ctx.fillStyle='${textSub}';
    ctx.font='700 30px -apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif';
    ctx.fillText('@DOTWHYFOLIO', 540, 770);
  </script></body></html>`;
}

const watermarkHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box;}
  html,body{width:960px;height:240px;background:transparent;overflow:hidden;}
</style></head><body><img src="data:image/svg+xml;base64,${Buffer.from(fs.readFileSync(path.join(BRAND_DIR,'dotwhyfolio_logo.svg'))).toString('base64')}" width="960" height="240"/></body></html>`;

const browser = await chromium.launch({ headless: true, executablePath: EXE, args: ARGS });
const page1 = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
await page1.setContent(dpHtml(true));
await page1.screenshot({ path: path.join(BRAND_DIR, 'dotwhyfolio_dp_dark.png') });
await page1.close();

const page1b = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
await page1b.setContent(dpHtml(false));
await page1b.screenshot({ path: path.join(BRAND_DIR, 'dotwhyfolio_dp_light.png') });
await page1b.close();

const page2 = await browser.newPage({ viewport: { width: 960, height: 240 } });
await page2.setContent(watermarkHtml);
await page2.screenshot({ path: path.join(BRAND_DIR, 'dotwhyfolio_watermark.png'), omitBackground: true });

await browser.close();
console.log('Rendered DotWhyFolio logo assets in', BRAND_DIR);
