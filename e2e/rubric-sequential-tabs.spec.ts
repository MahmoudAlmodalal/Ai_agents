import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug = 'project-idea-mvp';
const key = 'ai-agents-practical-assessments-v1';
const assessment = getTopicLearningContent(slug)!.practicalAssessment;
const [first, second] = assessment.criteria;

test('a stale rubric view edits only the chosen criterion after another tab saves a different one', async ({ context }) => {
  const stale = await context.newPage();
  const fresh = await context.newPage();
  await stale.setViewportSize({ width: 320, height: 800 });
  await fresh.setViewportSize({ width: 320, height: 800 });
  // Simulate a missed notification; both tabs still use real shared localStorage.
  await stale.addInitScript(() => {
    window.addEventListener('storage', event => event.stopImmediatePropagation(), true);
    window.addEventListener('focus', event => event.stopImmediatePropagation(), true);
    document.addEventListener('visibilitychange', event => event.stopImmediatePropagation(), true);
  });
  const rating = (page: typeof stale, criterion: typeof first) =>
    page.locator('.learning-activities').getByRole('group', { name: criterion.name, exact: true }).getByRole('combobox');
  const snapshot = () => fresh.evaluate(({ key, slug }) => JSON.parse(localStorage.getItem(key)!).byTopic[slug], { key, slug });

  await stale.goto('/learn/' + slug + '#reader-rubric');
  await fresh.goto('/learn/' + slug + '#reader-rubric');
  await expect(rating(stale, first)).toHaveValue('');
  await expect(rating(stale, second)).toHaveValue('');
  await rating(fresh, second).selectOption('in-progress');
  const before = await snapshot();
  expect(before.ratings).toHaveLength(1);
  expect(before.ratings[0]).toMatchObject({ criterionId: second.id, ratingId: 'in-progress' });
  await expect(rating(stale, second)).toHaveValue('');

  await rating(stale, first).selectOption('ready-for-review');
  await expect(rating(stale, first)).toHaveValue('ready-for-review');
  await expect(rating(stale, second)).toHaveValue('in-progress');
  const after = await snapshot();
  expect(after.ratings).toHaveLength(2);
  expect(after.ratings.find((r: { criterionId: string }) => r.criterionId === second.id)).toEqual(before.ratings[0]);
  expect(after.ratings.find((r: { criterionId: string }) => r.criterionId === first.id)).toMatchObject({ ratingId: 'ready-for-review' });

  // A sequential clear must also preserve a newer value of the other criterion.
  await rating(fresh, second).selectOption('not-yet');
  const changed = await snapshot();
  await expect(rating(stale, second)).toHaveValue('in-progress');
  await rating(stale, first).selectOption('');
  await expect(rating(stale, second)).toHaveValue('not-yet');
  const cleared = await snapshot();
  expect(cleared.ratings).toEqual(changed.ratings.filter((r: { criterionId: string }) => r.criterionId === second.id));
  await stale.reload();
  await expect(rating(stale, first)).toHaveValue('');
  await expect(rating(stale, second)).toHaveValue('not-yet');
  expect(await stale.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('rubric recovery merges unrelated changes but never auto-overwrites a conflicting disk rating', async ({ context }) => {
  const session = await context.newPage();
  const other = await context.newPage();
  await session.setViewportSize({ width: 320, height: 800 });
  await other.setViewportSize({ width: 320, height: 800 });
  await session.addInitScript(key => {
    const original = Storage.prototype.setItem;
    const originalRead = Storage.prototype.getItem;
    const control = window as unknown as { __blockRubricWrite: boolean; __blockRubricRead: boolean };
    control.__blockRubricWrite = true;
    control.__blockRubricRead = false;
    Storage.prototype.getItem = function (k) {
      if (k === key && control.__blockRubricRead) throw Error('Synthetic read failure');
      return originalRead.call(this, k);
    };
    Storage.prototype.setItem = function (k, value) {
      if (k === key && control.__blockRubricWrite) throw Error('Synthetic quota failure');
      return original.call(this, k, value);
    };
  }, key);
  const setBlocked = (blocked: boolean) => session.evaluate(blocked => {
    (window as unknown as { __blockRubricWrite: boolean }).__blockRubricWrite = blocked;
    window.dispatchEvent(new Event('focus'));
  }, blocked);
  const rating = (page: typeof session, criterion: typeof first) =>
    page.locator('.learning-activities').getByRole('group', { name: criterion.name, exact: true }).getByRole('combobox');
  const status = session.locator('.learning-activities').getByText(/تعذر حفظ السجل على هذا الجهاز/);
  const raw = () => other.evaluate(key => localStorage.getItem(key), key);
  await session.goto('/learn/' + slug + '#reader-rubric');
  await other.goto('/learn/' + slug + '#reader-rubric');
  await rating(session, first).selectOption('ready-for-review');
  await expect(status).toBeVisible();
  expect(await raw()).toBeNull();
  await rating(other, second).selectOption('in-progress');
  await setBlocked(false);
  await expect(rating(session, first)).toHaveValue('ready-for-review');
  await expect(rating(session, second)).toHaveValue('in-progress');
  await expect(session.locator('.learning-activities').getByText('تُحفظ اختيارات التقييم الذاتي في هذا المتصفح على هذا الجهاز فقط.')).toBeVisible();
  const merged = JSON.parse((await raw())!).byTopic[slug];
  expect(merged.ratings.map((r: { criterionId: string; ratingId: string }) => [r.criterionId, r.ratingId])).toEqual([[first.id, 'ready-for-review'], [second.id, 'in-progress']]);

  await setBlocked(true);
  await rating(session, first).selectOption('');
  await expect(status).toBeVisible();
  await rating(other, first).selectOption('not-yet');
  const persisted = await raw();
  await setBlocked(false);
  await expect(session.locator('.learning-activities').getByText(/تغيّر التقييم المحفوظ أثناء وجود اختيارات غير محفوظة/)).toBeVisible();
  await expect(rating(session, first)).toHaveValue('');
  expect(await raw()).toBe(persisted);
  let downloads = 0;
  session.on('download', () => downloads++);
  const disclosure = session.getByText('راجع النسختين قبل إعادة التحميل', { exact: true });
  expect((await disclosure.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await disclosure.press('Enter');
  const panel = disclosure.locator('..');
  const draftView = panel.getByRole('region', { name: 'اختيارات الجلسة (غير مؤكّدة الحفظ)' });
  const diskView = panel.getByRole('region', { name: 'قراءة النسخة المحفوظة' });
  await expect(draftView.getByRole('listitem').first()).toContainText('لا حكم مسجّل في هذه النسخة');
  await expect(diskView.getByRole('listitem').first()).toContainText('not-yet');
  expect(downloads).toBe(0);
  expect(await raw()).toBe(persisted);
  // A failed subsequent read must not present the old disk snapshot as current.
  await session.evaluate(() => {
    (window as unknown as { __blockRubricRead: boolean }).__blockRubricRead = true;
    window.dispatchEvent(new Event('focus'));
  });
  await expect(diskView).toContainText('النسخة المحفوظة غير مؤكّدة');
  await expect(diskView.getByRole('listitem')).toHaveCount(0);
  await expect(draftView.getByRole('listitem').first()).toContainText('لا حكم مسجّل في هذه النسخة');
  await session.evaluate(() => {
    (window as unknown as { __blockRubricRead: boolean }).__blockRubricRead = false;
    window.dispatchEvent(new Event('focus'));
  });
  await expect(diskView.getByRole('listitem').first()).toContainText('not-yet');
  const downloadLink = panel.getByRole('link', { name: 'نزّل ملاحظة المقارنة الخاصة' });
  expect((await downloadLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [download] = await Promise.all([session.waitForEvent('download'), downloadLink.press('Enter')]);
  expect(download.suggestedFilename()).toBe('rubric-recovery-' + slug + '.md');
  const note = await readFile(await download.path(), 'utf8');
  const [draftText, diskText] = note.split('## قراءة النسخة المحفوظة');
  expect(draftText).toContain(first.id + ' v' + first.version);
  expect(draftText).toContain('لا حكم مسجّل في هذه النسخة');
  expect(draftText).not.toContain('not-yet');
  expect(diskText).toContain('not-yet');
  expect(note).toContain('ليس نسخة استعادة');
  expect(await raw()).toBe(persisted);
  await session.emulateMedia({ media: 'print' });
  await expect(panel).toBeHidden();
  await session.emulateMedia({ media: 'screen' });
  await expect(panel).toBeVisible();
  await rating(session, second).selectOption('ready-for-review');
  await expect(rating(session, second)).toHaveValue('ready-for-review');
  await expect(draftView.getByRole('listitem').nth(1)).toContainText('ready-for-review');
  await expect(diskView.getByRole('listitem').nth(1)).toContainText('in-progress');
  expect(await raw()).toBe(persisted);
  await expect(rating(other, first)).toHaveValue('not-yet');
  await expect(rating(other, second)).toHaveValue('in-progress');
  // A reload is an explicit return to the persisted snapshot, not an auto-merge.
  await session.reload();
  await expect(rating(session, first)).toHaveValue('not-yet');
  await expect(rating(session, second)).toHaveValue('in-progress');
  await expect(disclosure).toHaveCount(0);
  expect(await raw()).toBe(persisted);
  expect(await session.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for(const writeStillBlocked of [false,true]){
  test('focus survives resolved rubric conflict without overstating recovery (write blocked '+writeStillBlocked+')',async({context})=>{
    const session=await context.newPage(),other=await context.newPage();
    await session.setViewportSize({width:320,height:800});
    await session.addInitScript(key=>{
      const original=Storage.prototype.setItem;
      const control=window as unknown as {__blockRubricRecoveryWrite:boolean};
      control.__blockRubricRecoveryWrite=false;
      Storage.prototype.setItem=function(k,value){
        if(k===key&&control.__blockRubricRecoveryWrite)throw Error('Synthetic rubric write failure');
        return original.call(this,k,value);
      };
    },key);
    const block=async(blocked:boolean,refresh=false)=>session.evaluate(({blocked,refresh})=>{
      (window as unknown as {__blockRubricRecoveryWrite:boolean}).__blockRubricRecoveryWrite=blocked;
      if(refresh)window.dispatchEvent(new Event('focus'));
    },{blocked,refresh});
    const rating=(page:typeof session,criterion:typeof first)=>page.locator('.learning-activities').getByRole('group',{name:criterion.name,exact:true}).getByRole('combobox');
    const snapshot=()=>other.evaluate(({key,slug})=>JSON.parse(localStorage.getItem(key)!).byTopic[slug],{key,slug});
    await session.goto('/learn/'+slug+'#reader-rubric');
    await other.goto('/learn/'+slug+'#reader-rubric');
    await rating(other,first).selectOption('not-yet');
    await rating(other,second).selectOption('in-progress');
    await expect(rating(session,first)).toHaveValue('not-yet');
    await expect(rating(session,second)).toHaveValue('in-progress');
    await block(true);
    await rating(session,first).selectOption('');
    await rating(other,first).selectOption('ready-for-review');
    const disclosure=session.getByText('راجع النسختين قبل إعادة التحميل',{exact:true});
    await expect(disclosure).toBeVisible();
    // An unrelated session change still has not reached storage.
    await rating(session,second).selectOption('ready-for-review');
    await expect(rating(other,second)).toHaveValue('in-progress');
    const before=await snapshot();
    expect(before.ratings.map((r:{ratingId:string})=>r.ratingId)).toEqual(['ready-for-review','in-progress']);
    await disclosure.press('Enter');
    const panel=disclosure.locator('..');
    const download=panel.getByRole('link',{name:'نزّل ملاحظة المقارنة الخاصة',exact:true});
    const focused=writeStillBlocked?download:disclosure;
    await focused.focus();
    await expect(focused).toBeFocused();
    if(!writeStillBlocked)await block(false);
    const rubric=session.getByRole('region',{name:assessment.title,exact:true});
    // The conflicting first criterion now matches the pending removal.
    // The unrelated pending second criterion must be recovered only when
    // a write is actually possible.
    await rating(other,first).selectOption('');
    await expect(disclosure).toHaveCount(0);
    const notice=rubric.getByText(/المقارنة السابقة لم تعد معروضة/);
    await expect(notice).toBeFocused();
    await expect(notice).toBeInViewport();
    await expect(rating(session,first)).toHaveValue('');
    await expect(rating(session,second)).toHaveValue('ready-for-review');
    if(writeStillBlocked){
      await expect(notice).toContainText('حفظ اختيارات الجلسة لسه غير مؤكّد');
      await expect(notice).toContainText('تعذر حفظ السجل على هذا الجهاز');
      const stored=await snapshot();
      expect(stored.ratings).toEqual([before.ratings[1]]);
      await block(false,true);
      await expect(notice).toBeFocused();
      await expect(notice).toContainText('تُحفظ اختيارات التقييم الذاتي في هذا المتصفح');
    }else{
      await expect(notice).toContainText('تُحفظ اختيارات التقييم الذاتي في هذا المتصفح');
      await expect(notice).not.toContainText('غير مؤكّد');
    }
    const after=await snapshot();
    expect(after.ratings).toMatchObject([{criterionId:second.id,ratingId:'ready-for-review'}]);
    await expect(rating(other,second)).toHaveValue('ready-for-review');
    await rating(session,second).focus();
    await expect(notice).toHaveCount(0);
    await expect(rating(session,second)).toBeFocused();
    await session.reload();
    await expect(rating(session,first)).toHaveValue('');
    await expect(rating(session,second)).toHaveValue('ready-for-review');
    expect(await session.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}

for (const scenario of ['replace', 'clear', 'removed', 'returned-to-same-rating'] as const) {
  test('stale rubric edit reviews the changed criterion before writing ('+scenario+')', async ({ context }) => {
    const stale = await context.newPage(), other = await context.newPage();
    await stale.setViewportSize({ width: 320, height: 800 });
    await stale.addInitScript(() => {
      window.addEventListener('storage', event => event.stopImmediatePropagation(), true);
      window.addEventListener('focus', event => event.stopImmediatePropagation(), true);
      document.addEventListener('visibilitychange', event => event.stopImmediatePropagation(), true);
    });
    const rating = (page: typeof stale, criterion: typeof first) =>
      page.getByRole('group', { name: criterion.name, exact: true }).getByRole('combobox');
    const raw = () => other.evaluate(key => localStorage.getItem(key), key);
    try {
      await stale.goto('/learn/' + slug + '#reader-rubric');
      await other.goto('/learn/' + slug + '#reader-rubric');
      await rating(stale, first).selectOption('not-yet');
      await rating(stale, second).selectOption('ready-for-review');
      await expect(rating(other, first)).toHaveValue('not-yet');
      const latest = scenario === 'removed' ? '' : scenario === 'returned-to-same-rating' ? 'not-yet' : 'in-progress';
      const initial = JSON.parse((await raw())!).byTopic[slug].ratings.find((r: { criterionId: string }) => r.criterionId === first.id);
      if (scenario === 'returned-to-same-rating') await rating(other, first).selectOption('in-progress');
      await rating(other, first).selectOption(latest);
      const before = await raw();
      if (scenario === 'returned-to-same-rating') {
        const revised = JSON.parse(before!).byTopic[slug].ratings.find((r: { criterionId: string }) => r.criterionId === first.id);
        expect(revised.ratingId).toBe(initial.ratingId);
        expect(revised.ratedAt).not.toBe(initial.ratedAt);
      }
      await expect(rating(stale, first)).toHaveValue('not-yet');
      const attempted = scenario === 'clear' || scenario === 'returned-to-same-rating' ? '' : 'ready-for-review';
      await rating(stale, first).focus();
      await rating(stale, first).selectOption(attempted);
      // The selected field changed since the rendering, unlike unrelated edits.
      expect(await raw()).toBe(before);
      await expect(rating(stale, first)).toHaveValue(latest);
      await expect(rating(stale, second)).toHaveValue('ready-for-review');
      const group = stale.getByRole('group', { name: first.name, exact: true });
      const notice = group.getByRole('status');
      await expect(notice).toContainText('تغيّر الحكم المحفوظ لهذا المعيار');
      await expect(notice).toContainText('لم نحفظ اختيارك');
      await expect(rating(stale, first)).toHaveAccessibleDescription(/تغيّر الحكم المحفوظ لهذا المعيار/);
      await expect(rating(stale, first)).toBeFocused();
      // The current selection is now reviewed; deliberately choose again.
      await rating(stale, first).selectOption(attempted);
      await expect(notice).toHaveCount(0);
      const after = JSON.parse((await raw())!).byTopic[slug];
      const previous = JSON.parse(before!).byTopic[slug];
      expect(after.ratings.find((r: { criterionId: string }) => r.criterionId === second.id))
        .toEqual(previous.ratings.find((r: { criterionId: string }) => r.criterionId === second.id));
      const stored = after.ratings.find((r: { criterionId: string }) => r.criterionId === first.id);
      if (attempted) expect(stored.ratingId).toBe(attempted);
      else expect(stored).toBeUndefined();
      await stale.reload();
      await expect(rating(stale, first)).toHaveValue(attempted);
      expect(await stale.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await stale.close(); await other.close(); }
  });
}

test('two genuinely cached offline readers review a changed rating without writing from a stale display', async ({ page, context }) => {
  const route = '/learn/' + slug;
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20000 }).toBe(true);
  const save = page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
  await expect(save).toBeEnabled();
  await save.press('Enter');
  await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 60000 });
  await page.close();
  await context.setOffline(true);
  const A = await context.newPage(), B = await context.newPage();
  const rating = (tab: typeof A) => tab.getByRole('group', { name: first.name, exact: true }).getByRole('combobox');
  try {
    await A.addInitScript(() => {
      window.addEventListener('storage', event => event.stopImmediatePropagation(), true);
      window.addEventListener('focus', event => event.stopImmediatePropagation(), true);
      document.addEventListener('visibilitychange', event => event.stopImmediatePropagation(), true);
    });
    for (const tab of [A,B]) {
      await tab.setViewportSize({ width: 320, height: 800 });
      const cdp = await context.newCDPSession(tab);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      expect((await tab.goto(route+'#reader-rubric'))?.fromServiceWorker()).toBe(true);
    }
    await expect(rating(A)).toHaveValue('');
    await rating(B).selectOption('in-progress');
    const before = await B.evaluate(key => localStorage.getItem(key), key);
    expect(before).toContain('in-progress');
    await expect(rating(A)).toHaveValue('');
    await rating(A).focus();
    await rating(A).selectOption('ready-for-review');
    expect(await B.evaluate(key => localStorage.getItem(key), key)).toBe(before);
    await expect(rating(A)).toHaveValue('in-progress');
    const notice = A.getByRole('group',{name:first.name,exact:true}).getByRole('status');
    await expect(notice).toContainText('لم نحفظ اختيارك');
    await expect(rating(A)).toBeFocused();
    await A.emulateMedia({ media: 'print' });
    await expect(notice).toBeHidden();
    await A.emulateMedia({ media: 'screen' });
    await rating(A).selectOption('ready-for-review');
    await expect(notice).toHaveCount(0);
    await expect(rating(B)).toHaveValue('ready-for-review');
    expect(await A.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await A.close(); await B.close(); }
});
