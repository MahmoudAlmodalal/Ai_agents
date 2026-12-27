import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const key = 'ai-agents:launch-guide:v1';

test('launch guide copies the personalized prompt, diagnoses a problem and respects storage opt-in', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/prompts');
  await page.getByRole('link', {name:'ابنِ مشروعك وانشره خطوة بخطوة'}).click();
  const idea = page.locator('#launch-idea');
  await expect(idea).toBeEnabled();
  await idea.fill('مواعيد نادي القراءة');
  const prompt = page.locator('#launch-text');
  await expect(prompt).toHaveValue(/مواعيد نادي القراءة/);
  await page.getByRole('button', {name:/^نسخ البرومبت:/}).click();
  const preview = await prompt.inputValue();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(preview);
  await page.getByRole('button', {name:'تعثّرت؟'}).click();
  await page.locator('#launch-problem').fill('مش عارف مين المستخدم');
  await expect(prompt).toHaveValue(/مش عارف مين المستخدم/);
  await expect(page.getByRole('button', {name:'الخطوة التالية'})).toBeDisabled();
  await page.getByRole('button', {name:'ارجع لبرومبت الخطوة'}).click();
  await expect(prompt).toHaveValue(preview);
  const save = page.getByRole('checkbox',{name:/احفظ تقدّمي/});
  const saved = () => page.evaluate(k => localStorage.getItem(k), key);
  expect(await saved()).toBeNull();
  await save.check();
  expect(await saved()).toContain('مواعيد نادي القراءة');
  await save.uncheck();
  expect(await saved()).toBeNull();
  await page.reload();
  await expect(idea).toBeEnabled();
  await expect(idea).toHaveValue('');
});

test('launch guide walks all 16 steps on mobile, resumes, exports and can change deployment path', async ({ page }) => {
  await page.setViewportSize({ width:360, height:780 });
  await page.goto('/prompts/launch');
  await page.getByRole('button', {name:'جرّب فكرة الواجبات'}).click();
  await page.getByRole('checkbox',{name:/احفظ تقدّمي/}).check();
  const confirm = page.getByRole('checkbox', {name:/تأكّدت بنفسي/});
  const prompt = page.locator('#launch-text');
  const note = page.locator('#launch-note');
  const next = page.getByRole('button', {name:'الخطوة التالية'});
  const link = 'https://my-project.netlify.app/';
  for (let i=1; i<=16; i++) {
    if (i===5) await page.reload();
    await expect(prompt).toHaveValue(new RegExp('الخطوة ' + i + ' من 16'));
    if (i>1) await expect(prompt).toHaveValue(new RegExp('ملاحظتي ' + (i-1)));
    const bounds = await prompt.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(360);
    await expect(note).toHaveValue('');
    await note.fill('ملاحظتي ' + i);
    if (i===3) {
      await confirm.check();
      await expect(next).toBeDisabled();
      await page.locator('input[name=hosting]').first().check();
    }
    if (i===13) await expect(prompt).toHaveValue(/Netlify Drop/);
    if (i===16) {
      const end = page.getByRole('button', {name:/أنهِ المسار/});
      await page.locator('#launch-url').fill('http://localhost:8088');
      await confirm.check();
      await expect(end).toBeDisabled();
      await page.locator('#launch-url').fill(link);
      await expect(prompt).not.toHaveValue(/my-project.netlify.app/);
      await confirm.check();
      await end.click();
    } else {
      await confirm.check();
      await next.click();
    }
  }
  await expect(page.locator('#launch-step')).toHaveText('أكملت تجربة موقعك كزائر');
  await page.reload();
  await expect(page.getByRole('link', {name:link})).toHaveAttribute('href', link);
  const download = page.waitForEvent('download');
  await page.getByRole('link', {name:'نزّل ملخّص المشروع'}).click();
  const report = await readFile(await (await download).path(), 'utf8');
  expect(report).toContain(link);
  expect(report).toContain('ملاحظتي 16');
  await page.getByRole('button',{name:/3\. ارسم الرحلة/}).click();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button',{name:'عدّل من هنا'}).click();
  await expect(note).toHaveValue('ملاحظتي 3');
  await page.locator('input[name=hosting]').last().check();
  await note.fill('أحتاج بيانات مشتركة بين جهازين');
  await confirm.check();
  await next.click();
  await expect(prompt).toHaveValue(/تطبيق يحتاج تشغيل خادم/);
  await expect(prompt).not.toHaveValue(/ملاحظتي 4/);
});

test('launch guide will not replace progress from another tab', async ({ page }) => {
  await page.goto('/prompts/launch');
  await page.getByRole('checkbox',{name:/احفظ تقدّمي/}).check();
  await page.evaluate(k => localStorage.setItem(k,'other draft'), key);
  await page.locator('#launch-idea').fill('فكرة أخرى');
  await expect(page.getByText(/تغيّرت النسخة في تبويب آخر/)).toBeVisible();
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe('other draft');
});

test('project workshop isolates launch state, revisions and deletion from a second tab',async({page,context})=>{
  await page.goto('/projects');
  await page.getByText('تفعيل الحفظ على هذا الجهاز').click();
  await expect(page.getByText(/الحفظ المحلي مفعّل/)).toBeVisible();
  for(const [i,hosting] of ['static','server'].entries()){
    await page.evaluate(({key,hosting,i})=>localStorage.setItem(key,JSON.stringify({
      idea:hosting,results:Array(16-i).fill('ملاحظة '+hosting),hosting,note:'',url:'https://example.org/'
    })),{key,hosting,i});
    await page.reload();
    await page.getByText('استيراد نسخة جديدة').click();
    await expect(page.getByLabel('فكرة المشروع النشط')).toHaveValue(hosting);
  }
  await page.getByText('متابعة ورشة الإطلاق').click();
  await expect(page.locator('#launch-url')).toHaveValue('https://example.org/');
  await page.getByRole('link',{name:'تبديل المشروع'}).click();
  await page.getByText('اختيار المشروع').click();
  await expect(page.getByLabel('فكرة المشروع النشط')).toHaveValue('static');
  await page.getByText('متابعة ورشة الإطلاق').click();
  await expect(page).toHaveURL(/\/prompts\/launch$/);
  await page.reload();
  await expect(page.locator('#launch-step')).toHaveText('أكملت تجربة موقعك كزائر');
  await page.getByRole('button',{name:/3\. ارسم الرحلة/}).click();
  page.once('dialog',d=>d.accept());
  await page.getByText('عدّل من هنا').click();
  await page.locator('input[name=hosting]').last().check();
  await expect(page.getByText('المشروع محفوظ على الجهاز')).toBeVisible();
  await page.reload();
  await expect(page.locator('input[name=hosting]').last()).toBeChecked();
  const other=await context.newPage();
  await other.goto('/projects');
  await other.locator('article[aria-current=true]').getByText('حذف نهائي').click();
  await other.getByText('تأكيد الحذف').click();
  await expect(other.getByText('حُذف المشروع.')).toBeVisible();
  await page.locator('#launch-note').fill('بعد الحذف');
  await expect(page.getByRole('alert').filter({hasText:'حُذف'})).toBeVisible();
  await other.getByText('اختيار المشروع').click();
  await expect(other.getByLabel('فكرة المشروع النشط')).toHaveValue('server');
  await other.getByText('متابعة ورشة الإطلاق').click();
  await expect(other.locator('#launch-url')).toHaveValue('https://example.org/');
});
