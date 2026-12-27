import { test, expect } from '@playwright/test';

test.describe('Saved Data Compatibility', () => {
  test('legacy bookmarks map to the same topic and newly saved favorites persist', async ({ page }) => {
    await page.goto('/');

    // 1. Preload localStorage with legacy bookmark id "topic-03" (User Flow)
    await page.evaluate(() => {
      localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['topic-03']));
    });
    await page.reload();

    // 2. Find topic card 05 and verify it is bookmarked
    const card05 = page.locator('article.topic-card').filter({ has: page.getByRole('link', { name: /User Flow/ }) });
    const bookmarkBtn05 = card05.getByRole('button', { name: /إزالة من المفضلة|حفظ في المفضلة/ });
    await expect(bookmarkBtn05).toHaveAttribute('aria-label', 'إزالة من المفضلة');

    // 3. Bookmark topic 01 (Project idea / MVP)
    const card01 = page.locator('article.topic-card').first();
    const bookmarkBtn01 = card01.getByRole('button', { name: /حفظ في المفضلة/ });
    await bookmarkBtn01.click();
    await expect(card01.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();

    // 4. Verify localStorage has written canonical slug
    const savedBookmarksRaw = await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'));
    expect(savedBookmarksRaw).toBeTruthy();
    const savedBookmarks = JSON.parse(savedBookmarksRaw!);
    // Must contain canonical slug
    expect(savedBookmarks).toContain('project-idea-mvp');
    // Must translate legacy topic-03 to user-flow-modeling
    expect(savedBookmarks).toContain('user-flow-modeling');

    // 5. Reload page and confirm favorites persist
    await page.reload();
    await expect(card01.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();
    await expect(card05.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();
  });

  test('legacy recently-viewed entries still identify the same topic and persist newly as canonical slugs', async ({ page }) => {
    await page.goto('/');

    // 1. Preload legacy recently-viewed with "topic-03"
    await page.evaluate(() => {
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['topic-03']));
    });
    await page.reload();

    // 2. Recently viewed section should display topic 05
    const recentlyViewedSection = page.locator('section').filter({ hasText: /شوهدت مؤخراً|شاهدتها مؤخراً/ });
    await expect(recentlyViewedSection).toBeVisible();
    await expect(recentlyViewedSection).toContainText('User Flow');

    // 3. Open topic 01 from card
    const card01 = page.locator('article.topic-card').first();
    await card01.getByRole('link', { name: 'قراءة الموضوع كاملاً' }).click();
    await expect(page).toHaveURL(/\/learn\/project-idea-mvp\/?$/);

    // 4. Verify localStorage recently viewed wrote canonical slug
    await expect.poll(() => page.evaluate(() => {
      return JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') || '[]')[0];
    })).toBe('project-idea-mvp');
    await page.goto('/');
    const updatedRecentlyViewed = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
    await expect(updatedRecentlyViewed).toContainText('اختيار فكرة المشروع وتحديد MVP');
    await expect(updatedRecentlyViewed.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true }))
      .toHaveAttribute('href', '/learn/project-idea-mvp');
  });

  test('current topic IDs keep favorites and preview history canonical across both readers', async ({ page }) => {
    await page.goto('/');
    const secondCard = page.locator('article.topic-card').filter({
      has: page.getByRole('link', { name: 'استجواب الفكرة واستكشاف المتطلبات (Grill Me)', exact: true }),
    });
    await secondCard.getByRole('button', { name: 'حفظ في المفضلة', exact: true }).click();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_bookmarks') || '[]')))
      .toEqual(['discovery-grill-me']);

    await secondCard.getByRole('button', { name: 'معاينة سريعة', exact: true }).click();
    const preview = page.getByRole('dialog', { name: 'استجواب الفكرة واستكشاف المتطلبات (Grill Me)' });
    await expect(preview.getByRole('button', { name: 'إزالة من المفضلة', exact: true })).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') || '[]')))
      .toEqual(['discovery-grill-me']);
    await preview.getByRole('link', { name: 'قراءة الموضوع كاملاً', exact: true }).click();
    await expect(page).toHaveURL(/\/learn\/discovery-grill-me\/?$/);
    const removeFavorite = page.getByRole('button', { name: 'إزالة من المفضلة', exact: true });
    await expect(removeFavorite).toHaveAttribute('aria-pressed', 'true');
    await removeFavorite.click();
    await expect(page.getByRole('button', { name: 'حفظ في المفضلة', exact: true })).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_bookmarks') || '[]'))).toEqual([]);

    await page.goto('/');
    await expect(secondCard.getByRole('button', { name: 'حفظ في المفضلة', exact: true })).toBeVisible();
    await expect(secondCard.getByRole('button', { name: 'إزالة من المفضلة', exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') || '[]')))
      .toEqual(['discovery-grill-me']);
  });
});

test('recent lesson cards offer one keyboard stop to read each lesson and a named favorite toggle', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 804 });
  await page.addInitScript(() => {
    if (!localStorage.getItem('engineering_guide_recently_viewed')) {
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['project-idea-mvp', 'topic-03']));
    }
  });
  await page.goto('/');
  const recent = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
  const openFirst = recent.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true });
  const openSecond = recent.getByRole('link', { name: /User Flow/ });
  const favoriteFirst = recent.getByRole('button', { name: 'المفضلة: اختيار فكرة المشروع وتحديد MVP', exact: true });
  const favoriteSecond = recent.getByRole('button', { name: /المفضلة: .*User Flow/ });
  await expect(recent.getByRole('article').getByRole('link')).toHaveCount(2);
  await expect(openSecond).toHaveAttribute('href', '/learn/user-flow-modeling');
  await expect(favoriteFirst).toHaveAttribute('aria-pressed', 'false');
  await favoriteFirst.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(favoriteFirst).toHaveAttribute('aria-pressed', 'true');
    for (let i = 0; i < 3; i++) {
      await page.keyboard.down('Enter');
      await expect(favoriteFirst).toHaveAttribute('aria-pressed', 'true');
    }
  } finally {
    await page.keyboard.up('Enter');
  }
  await expect(favoriteFirst).toBeFocused();
  await expect(favoriteFirst).toHaveAttribute('aria-pressed', 'true');
  await expect(favoriteSecond).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Tab');
  await expect(openFirst).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(favoriteSecond).toBeFocused();
  expect(Math.round((await openFirst.boundingBox())?.height ?? 0)).toBeGreaterThanOrEqual(44);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await openFirst.press('Enter');
  await expect(page).toHaveURL(/\/learn\/project-idea-mvp$/);
});

test('confirming recent history clear preserves favorites and unresolved legacy entries', async ({ page }) => {
  const recentKey = 'engineering_guide_recently_viewed';
  const favoritesKey = 'engineering_guide_bookmarks';
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto('/');
  await page.evaluate(([history, favorites]) => {
    localStorage.setItem(history, '["topic-03","topic-04"]');
    localStorage.setItem(favorites, '["topic-03"]');
  }, [recentKey, favoritesKey]);
  await page.reload();
  const recent = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
  const clear = recent.getByRole('button', { name: 'مسح السجل', exact: true });
  const confirm = recent.getByRole('group', { name: 'تمسح القراءات الأخيرة؟' });
  await expect(clear).toBeVisible();
  expect((await clear.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await clear.focus();
  await page.keyboard.press('Enter');
  await expect(confirm.getByRole('button', { name: 'إلغاء' })).toBeFocused();
  await expect(confirm).toHaveAccessibleDescription(/المفضلة ونسخ الدروس بدون إنترنت ما بتتغيّر/);
  for (const button of [confirm.getByRole('button', { name: 'إلغاء' }), confirm.getByRole('button', { name: 'تأكيد المسح' })]) {
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(key => localStorage.getItem(key), recentKey)).toBe('["topic-03","topic-04"]');
  expect(await confirm.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(confirm).toHaveCount(0);
  await expect(clear).toBeFocused();

  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const confirmButton = confirm.getByRole('button', { name: 'تأكيد المسح' });
  await expect(confirmButton).toBeFocused();
  await confirmButton.press('Enter');
  await expect(recent).toHaveCount(0);
  await expect(page.getByText(/تم مسح القراءات الأخيرة/)).toBeFocused();
  expect(await page.evaluate(key => localStorage.getItem(key), recentKey)).toBe('["topic-04"]');
  expect(await page.evaluate(key => localStorage.getItem(key), favoritesKey)).toBe('["topic-03"]');

  await page.reload();
  await expect(recent).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'محفوظات تحتاج اختيارًا' })).toBeVisible();
  const flowCard = page.locator('article.topic-card').filter({ has: page.getByRole('link', { name: /User Flow/ }) });
  await expect(flowCard.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();
});

test('a failed history clear leaves recent lessons visible and allows a retry', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('engineering_guide_recently_viewed', '["project-idea-mvp"]'));
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'engineering_guide_recently_viewed' && value === '[]' && !Reflect.get(window, '__allowHistoryClear')) {
        throw new DOMException('Temporarily unavailable', 'QuotaExceededError');
      }
      setItem.call(this, key, value);
    };
  });
  await page.reload();
  const recent = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
  await recent.getByRole('button', { name: 'مسح السجل', exact: true }).click();
  const confirm = recent.getByRole('button', { name: 'تأكيد المسح' });
  await confirm.click();
  await expect(recent.getByRole('alert')).toContainText('تعذّر مسح السجل');
  await expect(recent.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true })).toBeVisible();
  await page.evaluate(() => Reflect.set(window, '__allowHistoryClear', true));
  await confirm.click();
  await expect(page.getByText(/تم مسح القراءات الأخيرة/)).toBeVisible();
});

test('history confirmation titles stay fixed until explicitly cancelled and reopened', async ({ page, context }) => {
  const history = 'engineering_guide_recently_viewed';
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  await page.evaluate((key) => localStorage.setItem(key, '["project-idea-mvp","topic-04"]'), history);
  await page.reload();
  const recent = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
  const initial = recent.locator('a[href="/learn/project-idea-mvp"]');
  const newVisit = recent.locator('a[href="/learn/user-flow-modeling"]');
  await expect(initial).toBeVisible();
  await expect(newVisit).toHaveCount(0);
  await recent.getByRole('button', { name: 'مسح السجل', exact: true }).press('Enter');
  const confirm = recent.getByRole('group', { name: 'تمسح القراءات الأخيرة؟' });
  await expect(confirm.getByRole('button', { name: 'إلغاء' })).toBeFocused();
  const removalScope = confirm.getByRole('list', { name: 'الدروس المحددة للمسح' });
  await expect(removalScope.getByRole('listitem')).toHaveText(['اختيار فكرة المشروع وتحديد MVP']);

  const other = await context.newPage();
  await other.goto('/learn/user-flow-modeling');
  await expect(newVisit).toBeVisible();
  await expect(removalScope.getByRole('listitem')).toHaveText(['اختيار فكرة المشروع وتحديد MVP']);
  await expect(confirm.getByRole('button', { name: 'إلغاء' })).toBeFocused();
  await page.keyboard.press('Escape');
  const clear = recent.getByRole('button', { name: 'مسح السجل', exact: true });
  await expect(clear).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(removalScope.getByRole('listitem')).toHaveCount(2);
  await expect(removalScope.getByRole('listitem').first()).toContainText('User Flow');
  await page.keyboard.press('Escape');
  await expect(initial).toBeVisible();
  await expect(newVisit).toBeVisible();
});

// The persistence path is independent of the displayed confirmation titles.
test('confirming the open history snapshot still keeps a different visit added later', async ({ page, context }) => {
  const history = 'engineering_guide_recently_viewed';
  await page.goto('/');
  await page.evaluate((key) => localStorage.setItem(key, '["project-idea-mvp","topic-04"]'), history);
  await page.reload();
  const recent = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
  const initial = recent.locator('a[href="/learn/project-idea-mvp"]');
  const newVisit = recent.locator('a[href="/learn/user-flow-modeling"]');
  await recent.getByRole('button', { name: 'مسح السجل', exact: true }).press('Enter');
  const confirm = recent.getByRole('group', { name: 'تمسح القراءات الأخيرة؟' });
  await expect(confirm.getByRole('button', { name: 'إلغاء' })).toBeFocused();
  const other = await context.newPage();
  await other.goto('/learn/user-flow-modeling');
  await expect(newVisit).toBeVisible();
  await confirm.getByRole('button', { name: 'تأكيد المسح' }).press('Enter');
  await expect(page.getByText(/تم مسح القراءات الأخيرة التي اخترتها/)).toBeFocused();
  await expect(initial).toHaveCount(0);
  await expect(newVisit).toBeVisible();
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '[]'), history)).toEqual(['user-flow-modeling', 'topic-04']);
  await page.reload();
  await expect(newVisit).toBeVisible();
  await expect(initial).toHaveCount(0);
});

for (const action of ['confirm', 'escape']) {
  test(`open history confirmation keeps focus after a different tab empties the visible list (${action})`, async ({ page, context }) => {
    const key = 'engineering_guide_recently_viewed';
    const favorites = 'engineering_guide_bookmarks';
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    await page.evaluate(([key, favorites]) => {
      localStorage.setItem(key, '["project-idea-mvp","topic-04"]');
      localStorage.setItem(favorites, '["project-idea-mvp"]');
    }, [key, favorites]);
    await page.reload();
    const history = (tab: typeof page) => tab.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
    const open = (tab: typeof page) => history(tab).getByRole('button', { name: 'مسح السجل', exact: true }).press('Enter');
    const confirm = (tab: typeof page) => history(tab).getByRole('button', { name: 'تأكيد المسح', exact: true }).press('Enter');
    const openLesson = history(page).getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true });
    await open(page);
    const cancel = history(page).getByRole('button', { name: 'إلغاء', exact: true });
    await expect(cancel).toBeFocused();

    const other = await context.newPage();
    await other.goto('/');
    await open(other);
    await confirm(other);
    await expect(other.getByText(/تم مسح القراءات الأخيرة التي اخترتها/)).toBeFocused();
    await other.close();

    await expect(openLesson).toHaveCount(0);
    await expect(cancel).toBeFocused();
    await expect(history(page).getByRole('list', { name: 'الدروس المحددة للمسح' })).toContainText('اختيار فكرة المشروع وتحديد MVP');
    if (action === 'escape') {
      await page.keyboard.press('Escape');
    } else {
      await confirm(page);
    }
    const notice = page.getByText(action === 'escape' ? /ألغيت المسح/ : /ما انمسح إشي من هالتبويب/);
    await expect(notice).toBeFocused();
    await expect(notice).toBeInViewport();
    await expect(history(page)).toHaveCount(0);
    expect(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), [key, favorites]))
      .toEqual(['["topic-04"]', '["project-idea-mvp"]']);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test('recent lesson cards never animate when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem('engineering_guide_recently_viewed', '["project-idea-mvp"]');
    const observed: string[] = [];
    Reflect.set(window, '__recentCardMotion', observed);
    function inspect(node: Node) {
      if (!(node instanceof HTMLElement)) return;
      const cards = node.matches('article') ? [node] : [...node.querySelectorAll('article')];
      for (const card of cards) {
        if (!card.closest('section[aria-label="المواضيع التي شاهدتها مؤخراً"]')) continue;
        if ((card.style.transform && card.style.transform !== 'none') ||
            (card.style.opacity && card.style.opacity !== '1')) observed.push(card.getAttribute('style') ?? '');
      }
    }
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'attributes') inspect(record.target);
        for (const node of record.addedNodes) inspect(node);
      }
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
  });
  await page.goto('/');
  const recent = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
  const card = recent.getByRole('article');
  await expect(card).toBeVisible();
  await expect(card).toHaveCSS('animation-name', 'none');
  await expect(card).toHaveCSS('opacity', '1');
  await expect(card).toHaveCSS('transform', 'none');
  expect(await page.evaluate(() => Reflect.get(window, '__recentCardMotion'))).toEqual([]);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(() => card.evaluate(el => getComputedStyle(el).animationName)).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(card).toHaveCSS('animation-name', 'none');
  const lesson = card.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true });
  await lesson.focus();
  await expect(lesson).toBeFocused();
  await lesson.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp');
});

test('recent preview revisits keep their displayed order when blocked storage writes recover', async ({ page }) => {
  const key = 'engineering_guide_recently_viewed';
  const a = 'project-idea-mvp', b = 'discovery-grill-me';
  await page.setViewportSize({ width: 320, height: 812 });
  await page.addInitScript((historyKey) => {
    const originalSetItem = Storage.prototype.setItem;
    if (localStorage.getItem(historyKey) === null) {
      originalSetItem.call(localStorage, historyKey, '["topic-04"]');
    }
    Reflect.set(window, '__historyWriteBlocked', true);
    Storage.prototype.setItem = function (k, v) {
      if (k === historyKey && Reflect.get(window, '__historyWriteBlocked')) {
        throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
      }
      originalSetItem.call(this, k, v);
    };
  }, key);
  await page.goto('/');
  const recent = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
  const visitOrder = () => recent.getByRole('article').getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')));
  for (const slug of [a, b, a]) {
    const card = page.locator('article.topic-card').filter({ has: page.locator(`[data-catalog-result="${slug}:title"]`) });
    const opener = card.getByRole('button', { name: 'معاينة سريعة', exact: true });
    await expect(opener).toBeEnabled();
    await opener.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button',{name:'إغلاق',exact:true})).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  }
  await expect.poll(visitOrder).toEqual(['/learn/' + a, '/learn/' + b]);
  const status = page.getByRole('status', { name: 'حالة سجل القراءات', exact: true });
  await expect(status).toContainText('تعذّر تأكيد حفظ آخر تغيير');
  await expect(status).toContainText('الجلسة الحالية');
  await expect(page.getByText('تنبيه الحفظ المحلي:', { exact: true })).toHaveCount(0);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe('["topic-04"]');

  await page.evaluate(() => {
    Reflect.set(window, '__historyWriteBlocked', false);
    window.dispatchEvent(new Event('focus'));
  });
  await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) || '[]'), key)).toEqual([a, b, 'topic-04']);
  await expect(status).toContainText('سجل القراءات المحلي متاح الآن');
  await expect.poll(visitOrder).toEqual(['/learn/' + a, '/learn/' + b]);
  await page.reload();
  await expect.poll(visitOrder).toEqual(['/learn/' + a, '/learn/' + b]);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k) || '[]'), key)).toEqual([a, b, 'topic-04']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('unread recent history is not presented as empty and can be retried without writing other records', async ({ page }) => {
  const history = 'engineering_guide_recently_viewed';
  const favorites = 'engineering_guide_bookmarks';
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(([historyKey, favoritesKey]) => {
    const get = Storage.prototype.getItem, set = Storage.prototype.setItem;
    set.call(localStorage, historyKey, '["project-idea-mvp","topic-04"]');
    set.call(localStorage, favoritesKey, '["discovery-grill-me"]');
    Reflect.set(window, '__blockHistoryRead', true);
    Reflect.set(window, '__historyRetryWrites', []);
    Storage.prototype.getItem = function (key) {
      if (key === historyKey && Reflect.get(window, '__blockHistoryRead')) {
        throw new DOMException('Synthetic read failure', 'SecurityError');
      }
      return get.call(this, key);
    };
    Storage.prototype.setItem = function (key, value) {
      (Reflect.get(window, '__historyRetryWrites') as string[]).push(key);
      set.call(this, key, value);
    };
  }, [history, favorites]);
  await page.goto('/');
  const status = page.getByRole('status', { name: 'حالة سجل القراءات', exact: true });
  const retry = page.getByRole('button', { name: 'أعد التحقق من سجل القراءات', exact: true });
  await expect(status).toContainText('تعذّرت قراءة سجل القراءات المحفوظ');
  await expect(status).toContainText('هذا مش دليل إنه فارغ');
  await expect(page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' })).toHaveCount(0);
  await expect(page.getByText('تنبيه الحفظ المحلي:', { exact: true })).toHaveCount(0);
  await retry.press('Enter');
  await expect(retry).toBeFocused();
  await expect(status).toContainText('هذا مش دليل إنه فارغ');

  await page.evaluate(() => {
    Reflect.set(window, '__blockHistoryRead', false);
    Reflect.set(window, '__historyRetryWrites', []);
  });
  // The retry synchronously reads history; it does not change favorites,
  // unlinked legacy IDs, or write an otherwise unchanged history list.
  await retry.press('Enter');
  await expect(status).toContainText('سجل القراءات المحلي متاح الآن');
  await expect(retry).toBeFocused();
  await expect(page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' }).getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true })).toBeVisible();
  expect(await page.evaluate(([h, f]) => [localStorage.getItem(h), localStorage.getItem(f)], [history, favorites])).toEqual(['["project-idea-mvp","topic-04"]', '["discovery-grill-me"]']);
  expect(await page.evaluate(([h, f]) => (Reflect.get(window, '__historyRetryWrites') as string[]).filter(k => k === h || k === f), [history, favorites])).toEqual([]);
  expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('invalid recent history offers a safe retry without claiming that the list is empty', async ({ page }) => {
  const history = 'engineering_guide_recently_viewed';
  await page.addInitScript(key => { localStorage.setItem(key, '{malformed'); }, history);
  await page.goto('/');
  const status = page.getByRole('status', { name: 'حالة سجل القراءات', exact: true });
  const retry = page.getByRole('button', { name: 'أعد التحقق من سجل القراءات', exact: true });
  await expect(status).toContainText('بيانات سجل القراءات غير صالحة');
  await expect(page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' })).toHaveCount(0);
  await retry.press('Enter');
  await expect(status).toContainText('تُركت دون تغيير');
  expect(await page.evaluate(k => localStorage.getItem(k), history)).toBe('{malformed');
  await page.evaluate(k => localStorage.setItem(k, '[]'), history);
  await retry.press('Enter');
  await expect(status).toContainText('سجل القراءات المحلي متاح الآن');
  await expect(retry).toBeFocused();
  await expect(page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' })).toHaveCount(0);
  expect(await page.evaluate(k => localStorage.getItem(k), history)).toBe('[]');
});

test('reading or refreshing favorites never attempts an unchanged write; a deliberate edit still recovers',async({page,context})=>{
  const key='engineering_guide_bookmarks';
  const raw='[ "topic-01", "topic-04" ]';
  await page.setViewportSize({width:320,height:800});
  await page.addInitScript(({key,raw})=>{
    const write=Storage.prototype.setItem;
    if(localStorage.getItem(key)===null)write.call(localStorage,key,raw);
    Reflect.set(window,'__blockFavoriteWrites',true);
    Reflect.set(window,'__favoriteWriteAttempts',0);
    Storage.prototype.setItem=function(k,v){
      if(k===key){
        Reflect.set(window,'__favoriteWriteAttempts',Reflect.get(window,'__favoriteWriteAttempts')+1);
        if(Reflect.get(window,'__blockFavoriteWrites'))throw new DOMException('Synthetic quota failure','QuotaExceededError');
      }
      return write.call(this,k,v);
    };
  },{key,raw});
  await page.goto('/');
  const first=page.locator('article.topic-card').filter({has:page.locator('[data-catalog-result="project-idea-mvp:title"]')});
  const second=page.locator('article.topic-card').filter({has:page.locator('[data-catalog-result="discovery-grill-me:title"]')});
  const favorite=(card:typeof first)=>card.getByRole('button',{name:/حفظ في المفضلة|إزالة من المفضلة/});
  await expect(favorite(first)).toHaveAttribute('aria-pressed','true');
  await expect(favorite(second)).toHaveAttribute('aria-pressed','false');
  const warning=page.getByText('تنبيه الحفظ المحلي:',{exact:true});
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await expect(warning).toHaveCount(0);
  expect(await page.evaluate(()=>Reflect.get(window,'__favoriteWriteAttempts'))).toBe(0);
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
  // External read refresh must keep the actual key bytes as provided.
  const other=await context.newPage();
  await other.goto('/about');
  const newRaw='[ "topic-01", "topic-04", "prd-specification" ]';
  await other.evaluate(({key,newRaw})=>localStorage.setItem(key,newRaw),{key,newRaw});
  const prd=page.locator('article.topic-card').filter({has:page.locator('[data-catalog-result="prd-specification:title"]')});
  await expect(favorite(prd)).toHaveAttribute('aria-pressed','true');
  await expect(warning).toHaveCount(0);
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(newRaw);
  expect(await page.evaluate(()=>Reflect.get(window,'__favoriteWriteAttempts'))).toBe(0);
  // Only an explicit new favorite should try to persist and report denial.
  await favorite(second).press('Enter');
  await expect(favorite(second)).toHaveAttribute('aria-pressed','true');
  await expect(warning).toBeVisible();
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(newRaw);
  expect(await page.evaluate(()=>Reflect.get(window,'__favoriteWriteAttempts'))).toBeGreaterThan(0);
  await page.evaluate(()=>{
    Reflect.set(window,'__blockFavoriteWrites',false);
    window.dispatchEvent(new Event('focus'));
  });
  await expect(warning).toHaveCount(0);
  await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),key)).toEqual(['project-idea-mvp','topic-04','prd-specification','discovery-grill-me']);
  const attempts=await page.evaluate(()=>Reflect.get(window,'__favoriteWriteAttempts'));
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  expect(await page.evaluate(()=>Reflect.get(window,'__favoriteWriteAttempts'))).toBe(attempts);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('cancelling and re-adding session favorites during an initial read failure preserves only latest explicit choices',async({page})=>{
  const key='engineering_guide_bookmarks';
  const original='[ "project-idea-mvp", "topic-04", "prd-specification" ]';
  await page.setViewportSize({width:320,height:800});
  await page.addInitScript(({key,original})=>{
    const read=Storage.prototype.getItem,write=Storage.prototype.setItem;
    if(read.call(localStorage,key)===null)write.call(localStorage,key,original);
    Reflect.set(window,'__blockFavoriteReads',!sessionStorage.getItem('favorite-reads-recovered'));
    Reflect.set(window,'__favoriteWriteAttempts',0);
    Reflect.set(window,'__readRawFavorite',()=>read.call(localStorage,key));
    Storage.prototype.getItem=function(k){
      if(k===key&&Reflect.get(window,'__blockFavoriteReads'))throw new DOMException('Synthetic blocked read','SecurityError');
      return read.call(this,k);
    };
    Storage.prototype.setItem=function(k,v){
      if(k===key)Reflect.set(window,'__favoriteWriteAttempts',Reflect.get(window,'__favoriteWriteAttempts')+1);
      return write.call(this,k,v);
    };
  },{key,original});
  await page.goto('/');
  const favorite=(slug:string)=>page.locator('article.topic-card').filter({has:page.locator('[data-catalog-result="'+slug+':title"]')}).getByRole('button',{name:/حفظ في المفضلة|إزالة من المفضلة/});
  const a=favorite('project-idea-mvp'),b=favorite('discovery-grill-me'),other=favorite('prd-specification');
  const warning=page.getByText('تنبيه الحفظ المحلي:',{exact:true});
  await expect(warning).toBeVisible();
  await expect(a).toHaveAttribute('aria-pressed','false');
  for(const [button,pressed] of [[a,'true'],[b,'true'],[a,'false'],[b,'false'],[b,'true']] as const){
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed',pressed);
  }
  expect(await page.evaluate(()=>Reflect.get(window,'__readRawFavorite')())).toBe(original);
  expect(await page.evaluate(()=>Reflect.get(window,'__favoriteWriteAttempts'))).toBe(0);
  await page.evaluate(()=>{
    sessionStorage.setItem('favorite-reads-recovered','yes');
    Reflect.set(window,'__blockFavoriteReads',false);
    window.dispatchEvent(new Event('focus'));
  });
  await expect(warning).toHaveCount(0);
  await expect(a).toHaveAttribute('aria-pressed','false');
  await expect(b).toHaveAttribute('aria-pressed','true');
  await expect(other).toHaveAttribute('aria-pressed','true');
  await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),key)).toEqual(['topic-04','prd-specification','discovery-grill-me']);
  await page.reload();
  await expect(a).toHaveAttribute('aria-pressed','false');
  await expect(b).toHaveAttribute('aria-pressed','true');
  await expect(other).toHaveAttribute('aria-pressed','true');
  await expect(warning).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('quick preview reports an unpersisted favorite inside the dialog and clears it on verified recovery',async({page})=>{
  const key='engineering_guide_bookmarks';
  await page.setViewportSize({width:320,height:800});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(key=>{
    const write=Storage.prototype.setItem;
    if(localStorage.getItem(key)===null)write.call(localStorage,key,'[]');
    Reflect.set(window,'__blockPreviewFavorite',true);
    Storage.prototype.setItem=function(k,v){
      if(k===key&&Reflect.get(window,'__blockPreviewFavorite'))throw new DOMException('Synthetic quota failure','QuotaExceededError');
      return write.call(this,k,v);
    };
  },key);
  await page.goto('/');
  const opener=page.locator('.home-hero-actions').getByRole('button',{name:'معاينة سريعة'});
  await expect(opener).toBeEnabled();
  await opener.press('Enter');
  const dialog=page.getByRole('dialog');
  await expect(dialog.getByRole('button',{name:'إغلاق',exact:true})).toBeFocused();
  const favorite=dialog.getByRole('button',{name:/حفظ في المفضلة|إزالة من المفضلة/});
  const status=dialog.getByRole('status',{name:'حالة حفظ المفضلة',exact:true});
  await favorite.press('Enter');
  await expect(status).toContainText('تعذّر حفظ المفضلة');
  await expect(status).toBeInViewport();
  await expect(status).toContainText('قد يضيع عند إعادة التحميل');
  await expect(favorite).toBeFocused();
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await expect(favorite).toHaveAccessibleDescription(/ما بتحفظ نسخة للقراءة بدون نت/);
  await expect(favorite).toHaveAccessibleDescription(/تعذّر حفظ المفضلة/);
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe('[]');
  await expect(page.locator('#main-content')).toHaveAttribute('inert','');
  await page.evaluate(()=>{
    Reflect.set(window,'__blockPreviewFavorite',false);
    window.dispatchEvent(new Event('focus'));
  });
  await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),key)).toEqual(['project-idea-mvp']);
  await expect(status).toHaveText('');
  await expect(favorite).toBeFocused();
  await expect(favorite).toHaveAttribute('aria-pressed','true');
  await expect(favorite).not.toHaveAccessibleDescription(/تعذّر حفظ المفضلة/);
  await dialog.getByRole('button',{name:'إغلاق',exact:true}).press('Enter');
  await expect(opener).toBeFocused();
  await page.reload();
  const card=page.locator('article.topic-card').first();
  await expect(card.getByRole('button',{name:'إزالة من المفضلة',exact:true})).toHaveAttribute('aria-pressed','true');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

for(const failure of ['read-error','invalid'] as const){
  test('preview distinguishes '+failure+' from an empty favorites list at enlarged text',async({page})=>{
    const key='engineering_guide_bookmarks';
    const original=failure==='invalid'?'{malformed':'[ "prd-specification" ]';
    await page.setViewportSize({width:320,height:640});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.addInitScript(({key,original,failure})=>{
      const read=Storage.prototype.getItem,write=Storage.prototype.setItem;
      write.call(localStorage,key,original);
      Reflect.set(window,'__rawPreviewFavorite',()=>read.call(localStorage,key));
      Reflect.set(window,'__previewFavoriteWrites',0);
      Storage.prototype.getItem=function(k){
        if(k===key&&failure==='read-error')throw new DOMException('Synthetic blocked read','SecurityError');
        return read.call(this,k);
      };
      Storage.prototype.setItem=function(k,v){
        if(k===key)Reflect.set(window,'__previewFavoriteWrites',Reflect.get(window,'__previewFavoriteWrites')+1);
        return write.call(this,k,v);
      };
    },{key,original,failure});
    await page.goto('/');
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    const opener=page.locator('.home-hero-actions').getByRole('button',{name:'معاينة سريعة'});
    await expect(opener).toBeEnabled();
    await opener.press('Enter');
    const dialog=page.getByRole('dialog');
    await expect(dialog.getByRole('button',{name:'إغلاق',exact:true})).toBeFocused();
    const status=dialog.getByRole('status',{name:'حالة حفظ المفضلة',exact:true});
    const favorite=dialog.getByRole('button',{name:'حفظ في المفضلة',exact:true});
    const warning=failure==='invalid'?'بيانات المفضلة غير صالحة':'تعذّرت قراءة المفضلة';
    await expect(status).toContainText(warning);
    await expect(status).toBeInViewport();
    await expect(favorite).toHaveAccessibleDescription(new RegExp(warning));
    await favorite.press('Enter');
    const active=dialog.getByRole('button',{name:'إزالة من المفضلة',exact:true});
    await expect(active).toHaveAttribute('aria-pressed','true');
    await expect(active).toBeFocused();
    await expect(status).toContainText(warning);
    expect(await page.evaluate(()=>Reflect.get(window,'__rawPreviewFavorite')())).toBe(original);
    expect(await page.evaluate(()=>Reflect.get(window,'__previewFavoriteWrites'))).toBe(0);
    const content=dialog.getByRole('region',{name:'محتوى معاينة الدرس',exact:true});
    expect((await content.boundingBox())!.height).toBeGreaterThan(100);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  });
}
