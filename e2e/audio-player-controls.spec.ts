import { expect, test } from '@playwright/test';

for (const width of [320, 360]) {
  test(`audio controls stay touch-sized and preserve playback focus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.addInitScript(() => {
      let speaking = false;
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
        get speaking() { return speaking; },
        speak(item: SpeechSynthesisUtterance) { speaking = true; item.dispatchEvent(new Event('start')); },
        cancel() { speaking = false; },
        pause() {},
        resume() {},
      } });
    });
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'القارئ الصوتي', exact: true });
    await expect(toggle).toBeEnabled();
    await toggle.press('Enter');
    const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
    await expect(player).toBeVisible();
    const speed = player.getByRole('combobox', { name: 'سرعة القراءة' });
    for (const button of [...await player.getByRole('button').all(), speed]) {
      const size = (await button.boundingBox())!;
      expect(Math.round(size.width * 64) / 64).toBeGreaterThanOrEqual(44);
      expect(Math.round(size.height * 64) / 64).toBeGreaterThanOrEqual(44);
      expect(size.x).toBeGreaterThanOrEqual(0);
      expect(size.x + size.width).toBeLessThanOrEqual(width);
    }
    const pause = player.getByRole('button', { name: 'إيقاف مؤقت', exact: true });
    await pause.press('Enter');
    const resume = player.getByRole('button', { name: 'استئناف القراءة', exact: true });
    await expect(resume).toBeFocused();
    await expect(resume).toBeInViewport();
    await resume.press('Enter');
    await expect(pause).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(player.getByRole('button', { name: 'إيقاف كامل', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(player.getByRole('button', { name: 'الموضوع التالي', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(speed).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await player.getByRole('button', { name: 'إغلاق المشغل', exact: true }).press('Enter');
    await expect(player).toHaveCount(0);
    await expect(toggle).toBeFocused();
  });
}

test('changing audio speed uses the selected rate and does not resume paused speech', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.addInitScript(() => {
    const utterances: SpeechSynthesisUtterance[] = [];
    let speaking = false;
    (window as Window & { audioRates?: () => number[] }).audioRates = () => utterances.map(item => item.rate);
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      get speaking() { return speaking; },
      speak(item: SpeechSynthesisUtterance) { utterances.push(item); speaking = true; item.dispatchEvent(new Event('start')); },
      cancel() {
        speaking = false;
        const cancelled = utterances.at(-1);
        if (cancelled) setTimeout(() => cancelled.dispatchEvent(new Event('end')), 0);
      },
      pause() {},
      resume() {},
    } });
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'القارئ الصوتي', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'القارئ الصوتي', exact: true }).press('Enter');
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const speed = player.getByRole('combobox', { name: 'سرعة القراءة' });
  const rates = () => page.evaluate(() => {
    const getAudioRates = (window as Window & { audioRates?: () => number[] }).audioRates;
    if (!getAudioRates) throw new Error('The test speech recorder did not initialize');
    return getAudioRates();
  });
  await expect(speed).toHaveValue('1');
  expect(await rates()).toEqual([1]);
  await speed.selectOption('1.5');
  await expect(speed).toHaveValue('1.5');
  expect(await rates()).toEqual([1, 1.5]);
  const pause = player.getByRole('button', { name: 'إيقاف مؤقت', exact: true });
  await pause.press('Enter');
  await speed.selectOption('0.8');
  const resume = player.getByRole('button', { name: 'استئناف القراءة' });
  await expect(resume).toBeVisible();
  expect(await rates()).toEqual([1, 1.5]);
  await resume.press('Enter');
  expect(await rates()).toEqual([1, 1.5, expect.closeTo(0.8)]);
  await expect(pause).toBeFocused();
  await speed.selectOption('1');
  await expect(speed).toHaveValue('1');
  expect(await rates()).toEqual([1, 1.5, expect.closeTo(0.8), 1]);
});

test('unavailable speech is explained without falsely pressing the catalog toggle', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.clock.install();
  await page.addInitScript(() => Reflect.deleteProperty(window, 'speechSynthesis'));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'البحث', exact: true })).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const opener = page.getByRole('button', { name: 'القارئ الصوتي', exact: true });
  await expect(opener).toHaveAttribute('aria-pressed', 'false');
  await expect(opener).toBeEnabled();
  await opener.press('Enter');
  await expect(opener).toBeFocused();
  await expect(opener).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' })).toHaveCount(0);
  const toast = page.getByRole('status').filter({ hasText: 'القراءة الصوتية غير متاحة في هذا المتصفح. تقدر تفتح الدرس وتقرأ النص.' });
  await expect(toast).toBeVisible();
  const dismiss = toast.getByRole('button', { name: 'إغلاق التنبيه' });
  for (const control of [toast, dismiss]) {
    const box = (await control.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  const closeSize = (await dismiss.boundingBox())!;
  expect(closeSize.width).toBeGreaterThanOrEqual(44);
  expect(closeSize.height).toBeGreaterThanOrEqual(44);
  await dismiss.focus();
  await expect(dismiss).toBeFocused();
  await page.clock.fastForward(10_000);
  await expect(dismiss).toBeFocused();
  await expect(toast).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toast).toHaveCount(0);
  await expect(opener).toBeFocused();

  await expect(opener).toBeEnabled();
  await opener.press('Enter');
  await expect(toast).toBeVisible();
  await dismiss.focus();
  await expect(dismiss).toBeFocused();
  const firstLesson = page.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true });
  await firstLesson.focus();
  await expect(firstLesson).toBeFocused();
  await page.clock.fastForward(10_000);
  await expect(toast).toHaveCount(0);
  await expect(firstLesson).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('audio navigation distinguishes both course boundaries from filtered results', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.addInitScript(() => {
    const read: string[] = [];
    Reflect.set(window, 'testAudioReadList', () => [...read]);
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speaking: true,
      speak(item: SpeechSynthesisUtterance) { read.push(item.text); item.dispatchEvent(new Event('start')); },
      cancel() {},
      pause() {},
      resume() {},
    } });
  });
  await page.goto('/');
  const played = () => page.evaluate(() => Reflect.get(window, 'testAudioReadList')() as string[]);
  await expect(page.getByRole('button', { name: 'القارئ الصوتي', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'القارئ الصوتي', exact: true }).press('Enter');
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const previous = player.getByRole('button', { name: 'الموضوع السابق', exact: true });
  const next = player.getByRole('button', { name: 'الموضوع التالي', exact: true });
  await expect(previous).toBeDisabled();
  await expect(previous).toHaveAccessibleDescription('هذا أول موضوع بترتيب الدورة.');
  await previous.focus();
  await page.keyboard.press('Enter');
  expect(await played()).toHaveLength(1);
  await next.press('Enter');
  await expect(previous).toBeEnabled();
  await previous.press('Enter');
  await expect(previous).toBeFocused();
  await expect(previous).toBeDisabled();
  expect(await played()).toHaveLength(3);

  await page.locator('.site-header-sub').getByRole('button', { name: 'البحث', exact: true }).press('Enter');
  await page.getByRole('searchbox', { name: 'ابحث في المواضيع' }).fill('درس ٥٨');
  await page.getByRole('button', { name: 'الاستماع الصوتي للموضوع 58', exact: true }).press('Enter');
  await expect(next).toBeDisabled();
  await expect(next).toHaveAccessibleDescription('هذا آخر موضوع بترتيب الدورة.');
  await expect(player.getByText('هذا آخر موضوع بترتيب الدورة.', { exact: true })).toBeVisible();
  await next.focus();
  await page.keyboard.press('Enter');
  expect(await played()).toHaveLength(4);
  await previous.press('Enter');
  await expect(player).toContainText('موضوع 57');
  await expect(next).toBeEnabled();
  await expect(next).toHaveAccessibleDescription(/مش نتائج البحث/);
  expect(await played()).toHaveLength(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('queued audio is not announced as playing, and only the current failure changes playback status', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const utterances: SpeechSynthesisUtterance[] = [];
    Reflect.set(window, 'emitTestSpeech', (index: number, kind: string) => {
      utterances[index].dispatchEvent(new Event(kind));
    });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speak(event: SpeechSynthesisUtterance) { utterances.push(event); },
      cancel() {},
      pause() {},
      resume() {},
    } });
  });
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'القارئ الصوتي', exact: true });
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  await expect(player).toHaveCount(0);
  await expect(opener).toBeEnabled();
  await opener.press('Enter');
  const status = player.getByRole('status');
  await expect(status).toHaveText('بانتظار بدء القراءة الصوتية.');
  await expect(player.getByRole('button', { name: 'إيقاف مؤقت' })).toHaveCount(0);
  const next = player.getByRole('button', { name: 'الموضوع التالي' });
  await next.press('Enter');
  await expect(next).toBeFocused();
  const emit = (index: number, kind: string) => page.evaluate(([index, kind]) => Reflect.get(window, 'emitTestSpeech')(index, kind), [index, kind] as const);
  await emit(0, 'error');
  await emit(0, 'start');
  await expect(status).toHaveText('بانتظار بدء القراءة الصوتية.');
  const text = player.getByRole('link', { name: /اقرأ نص هذا الدرس/ });
  await expect(text).toHaveAttribute('href', '/learn/discovery-grill-me#reader-explanation');
  await emit(1, 'error');
  await expect(status).toHaveText('تعذّرت القراءة الصوتية لهذا الدرس.');
  await expect(next).toBeFocused();
  await expect(text).toHaveAttribute('href', '/learn/discovery-grill-me#reader-explanation');
  expect((await text.boundingBox())?.height).toBeGreaterThanOrEqual(44);

  const retry = player.getByRole('button', { name: 'جرّب تشغيل القراءة مرة ثانية' });
  await retry.press('Enter');
  await expect(status).toHaveText('بانتظار بدء القراءة الصوتية.');
  await emit(2, 'start');
  await expect(player.getByRole('button', { name: 'إيقاف مؤقت' })).toBeFocused();
  await expect(status).toBeEmpty();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await emit(2, 'error');
  await expect(text).toBeVisible();
  await text.press('Enter');
  await expect(page).toHaveURL('/learn/discovery-grill-me#reader-explanation');
  const explanation = page.getByRole('region', { name: 'الشرح الكامل', exact: true });
  await expect(explanation).toBeFocused();
  await expect(explanation).toBeInViewport();
  await expect(player).toHaveCount(0);
});

test('closing audio returns to its card or the catalog toggle when the card is filtered out', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 820 });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speaking: true,
      speak(item: SpeechSynthesisUtterance) { item.dispatchEvent(new Event('start')); },
      cancel() {},
    } });
  });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'الاستماع الصوتي للموضوع 01', exact: true });
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const close = player.getByRole('button', { name: 'إغلاق المشغل', exact: true });
  await expect(trigger).toBeEnabled();
  await trigger.press('Enter');
  await close.press('Escape');
  await expect(player).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await search.fill('درس ٥٨');
  await expect(trigger).toHaveCount(0);
  await close.press('Enter');
  await expect(player).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'القارئ الصوتي', exact: true })).toBeFocused();
  await expect(search).toHaveValue('درس ٥٨');
});

test('the current audio topic opens its written explanation even while playing and stops speech on departure', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.addInitScript(() => {
    let cancels = 0;
    let playing = false;
    Reflect.set(window, 'testAudioForWrittenLink', () => ({ cancels, playing }));
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      get speaking() { return playing; },
      speak(item: SpeechSynthesisUtterance) { playing = true; item.dispatchEvent(new Event('start')); },
      cancel() { cancels++; playing = false; },
      pause() { playing = false; },
      resume() { playing = true; },
    } });
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'القارئ الصوتي', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'القارئ الصوتي', exact: true }).press('Enter');
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const written = player.getByRole('link', { name: /اقرأ نص هذا الدرس/ });
  await expect(written).toHaveCount(1);
  await expect(written).toHaveAccessibleDescription('فتح الشرح في نفس التبويب يوقف القراءة الصوتية.');
  await expect(written).toHaveAttribute('href', '/learn/project-idea-mvp#reader-explanation');
  await player.getByRole('button', { name: 'الموضوع التالي' }).press('Enter');
  await expect(written).toHaveAttribute('href', '/learn/discovery-grill-me#reader-explanation');
  await expect(player.getByRole('button', { name: 'إيقاف مؤقت' })).toBeEnabled();
  const { height, width, x } = (await written.boundingBox())!;
  expect(height).toBeGreaterThanOrEqual(44);
  expect(width).toBeGreaterThanOrEqual(44);
  expect(x + width).toBeLessThanOrEqual(320);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const audio = () => page.evaluate(() => Reflect.get(window, 'testAudioForWrittenLink')() as { cancels: number; playing: boolean });
  const before = await audio();
  expect(before.playing).toBe(true);
  await written.press('Enter');
  await expect(page).toHaveURL('/learn/discovery-grill-me#reader-explanation');
  await expect(player).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'الشرح الكامل', exact: true })).toBeFocused();
  await expect.poll(audio).toEqual({ playing: false, cancels: before.cancels + 1 });
});

test('the reader restores keyboard focus after Stop without letting a previous end event interrupt new audio', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.addInitScript(() => {
    const utterances: SpeechSynthesisUtterance[] = [];
    Reflect.set(window, 'endReaderSpeechForTest', (index: number) => utterances[index].dispatchEvent(new Event('end')));
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speak(item: SpeechSynthesisUtterance) { utterances.push(item); item.dispatchEvent(new Event('start')); },
      cancel() {},
      pause() {},
      resume() {},
    } });
  });
  await page.goto('/learn/project-idea-mvp#reader-save-tools');
  const toolbar = page.getByRole('group', { name: 'أدوات قراءة الموضوع' });
  const play = toolbar.getByRole('button', { name: 'الاستماع للمقدمة', exact: true });
  const pause = toolbar.getByRole('button', { name: 'إيقاف مؤقت', exact: true });
  const stop = toolbar.getByRole('button', { name: 'إيقاف القراءة', exact: true });
  const emitEnd = (index: number) => page.evaluate(i => Reflect.get(window, 'endReaderSpeechForTest')(i), index);

  await play.press('Enter');
  await expect(pause).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(stop).toBeFocused();
  expect((await stop.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Enter');
  await expect(stop).toHaveCount(0);
  await expect(play).toBeFocused();

  await page.keyboard.press('Space');
  await expect(stop).toBeVisible();
  await emitEnd(0);
  await expect(pause).toBeFocused();
  await expect(stop).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(stop).toBeFocused();
  await emitEnd(1);
  await expect(stop).toHaveCount(0);
  await expect(play).toBeFocused();
  await expect(play).toBeInViewport();

  await play.press('Enter');
  const bookmark = toolbar.getByRole('button', { name: 'حفظ في المفضلة', exact: true });
  await bookmark.focus();
  await emitEnd(2);
  await expect(stop).toHaveCount(0);
  await expect(bookmark).toBeFocused();
  await expect(bookmark).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('natural audio completion offers replay and the full text without counting a manual stop as completion', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.addInitScript(() => {
    const spoken: SpeechSynthesisUtterance[] = [];
    Reflect.set(window, 'testExcerptEnd', (index: number) => spoken[index].dispatchEvent(new Event('end')));
    Reflect.set(window, 'testExcerptText', () => spoken.map(item => item.text));
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speaking: true,
      speak(item: SpeechSynthesisUtterance) {
        spoken.push(item);
        item.dispatchEvent(new Event('start'));
      },
      cancel() {},
      pause() {},
      resume() {},
    } });
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'القارئ الصوتي', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'القارئ الصوتي', exact: true }).press('Enter');
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const pause = player.getByRole('button', { name: 'إيقاف مؤقت', exact: true });
  await pause.focus();
  const status = player.getByRole('status');
  const end = (index: number) => page.evaluate(i => Reflect.get(window, 'testExcerptEnd')(i), index);
  await end(0);
  await expect(status).toHaveText('انتهى المقطع الصوتي، مش الدرس كامل. افتح النص لتكمّل الشرح.');
  const replay = player.getByRole('button', { name: 'أعد تشغيل المقطع', exact: true });
  await expect(replay).toBeFocused();
  const written = player.getByRole('link', { name: /اقرأ نص هذا الدرس/ });
  await expect(written).toHaveAttribute('href', '/learn/project-idea-mvp#reader-explanation');
  expect((await replay.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await replay.press('Enter');
  await expect(pause).toBeFocused();
  await expect(status).toBeEmpty();
  const played = await page.evaluate(() => Reflect.get(window, 'testExcerptText')() as string[]);
  expect(played).toHaveLength(2);
  expect(played[1]).toBe(played[0]);
  await end(0);
  await expect(pause).toBeFocused();
  await expect(status).toBeEmpty();

  const stop = player.getByRole('button', { name: 'إيقاف كامل', exact: true });
  await stop.press('Enter');
  await end(1);
  await expect(stop).toBeFocused();
  await expect(stop).toHaveAttribute('aria-disabled', 'true');
  await expect(status).toHaveText('توقّفت القراءة. لما تشغّلها مرة ثانية، بتبدأ من أول المقطع.');
  await expect(replay).toHaveCount(0);
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => Reflect.get(window, 'testExcerptText')().length)).toBe(2);
  const restart = player.getByRole('button', { name: 'تشغيل القراءة', exact: true });
  await restart.press('Enter');
  await expect(pause).toBeFocused();
  await expect(stop).not.toHaveAttribute('aria-disabled', 'true');
  await expect(status).toBeEmpty();
  expect(await page.evaluate(() => Reflect.get(window, 'testExcerptText')())).toEqual([played[0], played[0], played[0]]);
  await written.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-explanation');
  await expect(page.getByRole('region', { name: 'الشرح الكامل', exact: true })).toBeFocused();
});

test('the lesson introduction stays pending until the speech engine confirms playback', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const utterances: SpeechSynthesisUtterance[] = [];
    Reflect.set(window, 'readerSpeechCount', () => utterances.length);
    Reflect.set(window, 'readerSpeechStart', (index: number) => utterances[index].dispatchEvent(new Event('start')));
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speak(item: SpeechSynthesisUtterance) { utterances.push(item); },
      cancel() {},
      pause() {},
      resume() {},
    } });
  });
  await page.goto('/learn/project-idea-mvp#reader-save-tools');
  const toolbar = page.getByRole('group', { name: 'أدوات قراءة الموضوع' });
  const play = toolbar.getByRole('button', { name: 'الاستماع للمقدمة', exact: true });
  const pending = toolbar.getByRole('button', { name: 'بانتظار بدء المقدمة', exact: true });
  const pause = toolbar.getByRole('button', { name: 'إيقاف مؤقت', exact: true });
  const status = toolbar.getByRole('status', { name: 'حالة صوت المقدمة', exact: true });
  const stop = toolbar.getByRole('button', { name: 'إيقاف القراءة', exact: true });
  await play.press('Enter');
  await expect(pending).toBeFocused();
  await expect(pending).toHaveAttribute('aria-disabled', 'true');
  await expect(status).toHaveText('بانتظار المتصفح يبدأ القراءة الصوتية.');
  await expect(pause).toHaveCount(0);
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => Reflect.get(window, 'readerSpeechCount')())).toBe(1);
  await stop.press('Enter');
  await expect(play).toBeFocused();
  await expect(status).toBeEmpty();
  await play.press('Enter');
  await page.evaluate(() => Reflect.get(window, 'readerSpeechStart')(0));
  await expect(pending).toBeFocused();
  await expect(pause).toHaveCount(0);
  await page.evaluate(() => Reflect.get(window, 'readerSpeechStart')(1));
  await expect(pause).toBeFocused();
  await expect(status).toBeEmpty();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('reduced-motion audio player appears without moving and closes back to its trigger', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.addInitScript(() => {
    let speaking = false;
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      get speaking() { return speaking; },
      speak(item: SpeechSynthesisUtterance) { speaking = true; item.dispatchEvent(new Event('start')); },
      cancel() { speaking = false; },
    } });
    const frames: string[] = [];
    Reflect.set(window, '__audioMotionFrames', frames);
    const selector = 'aside[aria-label="مشغل القراءة الصوتية الذكية"]';
    new MutationObserver(records => {
      for (const record of records) {
        const target = record.target;
        const nodes = record.type === 'attributes' ? [target] : [...record.addedNodes];
        for (const node of nodes) {
          if (!(node instanceof HTMLElement)) continue;
          const bar = node.matches(selector) ? node : node.querySelector<HTMLElement>(selector);
          const style = bar?.getAttribute('style');
          if (style && (style.includes('translateY') || (bar?.style.opacity && bar.style.opacity !== '1'))) frames.push(style);
        }
      }
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
  });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'القارئ الصوتي', exact: true });
  await expect(toggle).toBeEnabled();
  await toggle.press('Enter');
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  await expect(player.getByRole('button', { name: 'إيقاف مؤقت', exact: true })).toBeVisible();
  await expect(player).toHaveCSS('animation-name', 'none');
  await expect(player).toHaveCSS('transform', 'none');
  expect(await page.evaluate(() => Reflect.get(window, '__audioMotionFrames'))).toEqual([]);
  const [wave] = await player.locator('[class*="equalizer-bar-"]').all();
  await expect(wave).toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(() => player.evaluate(el => getComputedStyle(el).animationName)).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(player).toHaveCSS('animation-name', 'none');
  await player.getByRole('button', { name: 'إغلاق المشغل', exact: true }).press('Enter');
  await expect(player).toHaveCount(0);
  await expect(toggle).toBeFocused();
});

test('an audio help toast waits while hovered or keyboard-focused and does not steal focus on expiry', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.clock.install();
  await page.addInitScript(() => Reflect.deleteProperty(window, 'speechSynthesis'));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'البحث', exact: true })).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const opener = page.getByRole('button', { name: 'القارئ الصوتي', exact: true });
  await expect(opener).toBeEnabled();
  await opener.press('Enter');
  const toast = page.getByRole('status').filter({ hasText: 'القراءة الصوتية غير متاحة في هذا المتصفح' });
  await expect(toast).toBeVisible();
  await toast.hover();
  await page.clock.fastForward(7_000);
  await expect(toast).toBeVisible();
  await expect(opener).toBeFocused();
  const dismiss = toast.getByRole('button', { name: 'إغلاق التنبيه', exact: true });
  await dismiss.focus();
  await page.mouse.move(1, 1);
  await page.clock.fastForward(7_000);
  await expect(dismiss).toBeFocused();
  await expect(toast).toBeVisible();
  await opener.focus();
  await page.clock.fastForward(7_000);
  await expect(toast).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('unconfirmed catalog audio times out without losing the written lesson or restarting on its own', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.addInitScript(() => {
    const jobs: SpeechSynthesisUtterance[] = [];
    let cancellations = 0;
    Reflect.set(window, 'catalogSpeechTest', { jobs, cancellations: () => cancellations });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speak(event: SpeechSynthesisUtterance) { jobs.push(event); },
      cancel() { cancellations += 1; jobs.at(-1)?.dispatchEvent(new Event('error')); },
      pause() {},
      resume() {},
    } });
  });
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'القارئ الصوتي', exact: true });
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const status = player.getByRole('status');
  await expect(opener).toBeEnabled();
  await opener.press('Enter');
  await expect(status).toHaveText('بانتظار بدء القراءة الصوتية.');
  const textLink = player.getByRole('link', { name: /اقرأ نص هذا الدرس/ });
  const href = await textLink.getAttribute('href');
  const beforeCancel = await page.evaluate(() => Reflect.get(window, 'catalogSpeechTest').cancellations());
  await page.clock.fastForward(13_000);
  await expect(status).toHaveText('المتصفح ما أكّد بدء الصوت خلال المهلة. جرّب مرة ثانية أو افتح الشرح المكتوب.');
  await expect(opener).toBeFocused();
  await expect(textLink).toHaveAttribute('href', href!);
  await expect(textLink).toBeVisible();
  const counts = () => page.evaluate(() => {
    const fixture = Reflect.get(window, 'catalogSpeechTest');
    return [fixture.jobs.length, fixture.cancellations()];
  });
  expect(await counts()).toEqual([1, beforeCancel + 1]);
  const emit = (index: number, name: string) => page.evaluate(([index, name]) => Reflect.get(window, 'catalogSpeechTest').jobs[index].dispatchEvent(new Event(name)), [index, name] as const);
  await emit(0, 'start');
  await expect(status).toContainText('ما أكّد بدء الصوت');
  const retry = player.getByRole('button', { name: 'جرّب تشغيل القراءة مرة ثانية' });
  await retry.press('Enter');
  await expect(status).toHaveText('بانتظار بدء القراءة الصوتية.');
  await emit(0, 'end');
  await expect(status).toHaveText('بانتظار بدء القراءة الصوتية.');
  await emit(1, 'start');
  const pause = player.getByRole('button', { name: 'إيقاف مؤقت', exact: true });
  await expect(pause).toBeFocused();
  await page.clock.fastForward(13_000);
  await expect(pause).toBeFocused();
  await expect(status).toBeEmpty();
  expect((await counts())[0]).toBe(2);
  await textLink.press('Enter');
  await expect(page).toHaveURL(new RegExp(href! + '$'));
  await expect(page.getByRole('region', { name: 'الشرح الكامل', exact: true })).toBeFocused();
});

test('the lesson introduction offers manual retry and a native text link when startup is not confirmed', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.addInitScript(() => {
    const jobs: SpeechSynthesisUtterance[] = [];
    Reflect.set(window, 'lessonSpeechJobs', jobs);
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speak(item: SpeechSynthesisUtterance) { jobs.push(item); },
      cancel() { jobs.at(-1)?.dispatchEvent(new Event('error')); },
      pause() {},
      resume() {},
    } });
  });
  await page.goto('/learn/project-idea-mvp#reader-save-tools');
  const toolbar = page.getByRole('group', { name: 'أدوات قراءة الموضوع' });
  const play = toolbar.getByRole('button', { name: 'الاستماع للمقدمة', exact: true });
  const stop = toolbar.getByRole('button', { name: 'إيقاف القراءة', exact: true });
  const status = toolbar.getByRole('status', { name: 'حالة صوت المقدمة' });
  const retry = toolbar.getByRole('button', { name: 'جرّب الاستماع للمقدمة مرة ثانية' });
  const written = toolbar.getByRole('link', { name: 'تابع بالشرح المكتوب', exact: true });
  const jobsCount = () => page.evaluate(() => Reflect.get(window, 'lessonSpeechJobs').length);
  const emit = (index: number, name: string) => page.evaluate(([index, name]) => Reflect.get(window, 'lessonSpeechJobs')[index].dispatchEvent(new Event(name)), [index, name] as const);

  await play.press('Enter');
  await stop.focus();
  await expect(status).toHaveText('بانتظار المتصفح يبدأ القراءة الصوتية.');
  await page.clock.fastForward(13_000);
  await expect(status).toContainText('ما أكّد بدء صوت المقدمة');
  await expect(retry).toBeFocused();
  await expect(stop).toHaveCount(0);
  expect((await written.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await jobsCount()).toBe(1);
  await emit(0, 'start');
  await expect(status).toContainText('ما أكّد بدء صوت المقدمة');
  await retry.press('Enter');
  await expect(status).toHaveText('بانتظار المتصفح يبدأ القراءة الصوتية.');
  await emit(1, 'start');
  await page.clock.fastForward(13_000);
  await expect(toolbar.getByRole('button', { name: 'إيقاف مؤقت', exact: true })).toBeFocused();
  await expect(status).toBeEmpty();
  await stop.press('Enter');
  await expect(play).toBeFocused();
  await play.press('Enter');
  await page.clock.fastForward(13_000);
  await expect(written).toHaveAttribute('href', '#reader-explanation');
  await written.press('Enter');
  await expect(page).toHaveURL(/#reader-explanation$/);
  await expect(page.getByRole('region', { name: 'الشرح الكامل', exact: true })).toBeFocused();
  expect(await jobsCount()).toBe(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('held Enter pauses or advances the catalog reader only once per deliberate press', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.addInitScript(() => {
    const calls = { starts: 0, pauses: 0, resumes: 0 };
    let speaking = false;
    let paused = false;
    Reflect.set(window, 'readHeldAudioCalls', () => ({ ...calls }));
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      get speaking() { return speaking; },
      get paused() { return paused; },
      speak(item: SpeechSynthesisUtterance) {
        calls.starts++;
        speaking = true;
        item.dispatchEvent(new Event('start'));
      },
      cancel() { speaking = false; paused = false; },
      pause() { calls.pauses++; paused = true; },
      resume() { calls.resumes++; paused = false; },
    } });
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'القارئ الصوتي', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'القارئ الصوتي', exact: true }).press('Enter');
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const pause = player.getByRole('button', { name: 'إيقاف مؤقت', exact: true });
  const resume = player.getByRole('button', { name: 'استئناف القراءة', exact: true });
  const calls = () => page.evaluate(() => Reflect.get(window, 'readHeldAudioCalls')());
  await pause.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(resume).toBeFocused();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await expect(resume).toBeFocused();
    expect(await calls()).toEqual({ starts: 1, pauses: 1, resumes: 0 });
  } finally {
    await page.keyboard.up('Enter');
  }
  await resume.press('Enter');
  await expect(pause).toBeFocused();
  expect(await calls()).toEqual({ starts: 1, pauses: 1, resumes: 1 });

  const next = player.getByRole('button', { name: 'الموضوع التالي', exact: true });
  const text = player.getByRole('link', { name: /اقرأ نص هذا الدرس/ });
  await next.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(text).toHaveAttribute('href', '/learn/discovery-grill-me#reader-explanation');
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await expect(text).toHaveAttribute('href', '/learn/discovery-grill-me#reader-explanation');
    await expect(next).toBeFocused();
    expect(await calls()).toEqual({ starts: 2, pauses: 1, resumes: 1 });
  } finally {
    await page.keyboard.up('Enter');
  }
  await next.press('Enter');
  await expect(text).toHaveAttribute('href', '/learn/prd-specification#reader-explanation');
  expect(await calls()).toEqual({ starts: 3, pauses: 1, resumes: 1 });
});

test('the speed selector keeps native Escape behavior without cancelling the reading', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.addInitScript(() => {
    let cancels = 0;
    Reflect.set(window, 'audioEscapeCancels', () => cancels);
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speaking: true,
      speak(item: SpeechSynthesisUtterance) { item.dispatchEvent(new Event('start')); },
      cancel() { cancels++; },
    } });
  });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'القارئ الصوتي', exact: true });
  await expect(toggle).toBeEnabled();
  await toggle.press('Enter');
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const speed = player.getByRole('combobox', { name: 'سرعة القراءة' });
  const before = await page.evaluate(() => Reflect.get(window, 'audioEscapeCancels')());
  await expect(speed).toHaveValue('1',{timeout:1200});
  await speed.focus();
  await speed.press('Escape');
  await expect(player).toBeVisible({timeout:1500});
  await expect(speed).toBeFocused();
  await expect(speed).toHaveValue('1');
  expect(await page.evaluate(() => Reflect.get(window, 'audioEscapeCancels')())).toBe(before);
  await page.keyboard.press('Tab');
  const close = player.getByRole('button', { name: 'إغلاق المشغل' });
  await expect(close).toBeFocused();
  await close.press('Escape');
  await expect(player).toHaveCount(0);
  await expect(toggle).toBeFocused();
});

test('modified or composing Escape does not close the audio player', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speaking: true,
      speak(item: SpeechSynthesisUtterance) { item.dispatchEvent(new Event('start')); },
      cancel() {},
    } });
  });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'القارئ الصوتي', exact: true });
  await expect(toggle).toBeEnabled();
  await toggle.press('Enter');
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const close = player.getByRole('button', { name: 'إغلاق المشغل' });
  await close.focus();
  const optionCases: Pick<KeyboardEventInit, 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey' | 'isComposing' | 'keyCode' | 'repeat'>[] = [{ctrlKey:true},{altKey:true},{shiftKey:true},{metaKey:true},{isComposing:true},{keyCode:229},{repeat:true}];
  for (const options of optionCases) {
    expect(await close.evaluate((node, options) => node.dispatchEvent(new KeyboardEvent('keydown',{
      key:'Escape',bubbles:true,cancelable:true,...options,
    })), options)).toBe(true);
    await expect(close).toBeFocused();
    await expect(player).toBeVisible();
  }
  await close.press('Escape');
  await expect(player).toHaveCount(0);
  await expect(toggle).toBeFocused();
});
