import { chromium } from '@playwright/test';
const pages = ['/', '/start', '/learn', '/learn/project-idea-mvp', '/prompts', '/dashboard', '/tools', '/glossary', '/faq', '/cheatsheet', '/saved', '/about', '/roadmap', '/templates', '/diagrams', '/models'];
const b = await chromium.launch();
for (const w of [390, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, locale: 'ar' });
  const pg = await ctx.newPage();
  const issues = [];
  pg.on('console', m => { if (m.type() === 'error') issues.push(m.text().slice(0,200)); });
  pg.on('pageerror', e => issues.push('PAGEERROR: ' + String(e).slice(0,200)));
  for (const p of pages) {
    const name = (p === '/' ? 'home' : p.slice(1).replace(/\//g,'_')) + '-' + w;
    try {
      await pg.goto('http://localhost:3000' + p, { waitUntil: 'networkidle', timeout: 30000 });
      const overflow = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const h1 = await pg.evaluate(() => document.querySelectorAll('h1').length);
      await pg.screenshot({ path: '/home/sandbox/shots/' + name + '.png', fullPage: false });
      console.log(name, 'overflow=' + overflow, 'h1=' + h1);
    } catch (e) { console.log(name, 'ERROR', String(e).slice(0,150)); }
  }
  if (issues.length) console.log('CONSOLE(' + w + '):', [...new Set(issues)].slice(0,10));
  await ctx.close();
}
await b.close();
