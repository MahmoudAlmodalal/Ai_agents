import { test, expect } from '@playwright/test';

for (const hosting of ['undecided', 'server', 'static']) {
  test('manual release checks and no network probe — ' + hosting, async ({ page }) => {
    const hits: string[] = [];
    await page.route('https://student.example.org/**', route => {
      hits.push(route.request().url());
      return route.abort();
    });
    await page.addInitScript(path => localStorage.setItem('ai-agents:launch-guide:v1', JSON.stringify({
      idea: 'فحص', hosting: path, results: Array(path === 'undecided' ? 2 : 15).fill('شاهدت'), url: '', note: '',
    })), hosting);
    await page.goto('/prompts/launch');
    await page.getByText(/دليل فحص النشر والرجوع/).click();
    if (hosting === 'undecided') {
      await expect(page.getByText(/حدّد مسار الاستضافة/)).toBeVisible();
      await expect(page.getByText(/مجلد البناء الناتج/)).toHaveCount(0);
      return;
    }
    await expect(page.getByText(hosting === 'server' ? /أسماء متغيرات البيئة فقط/ : /مجلد البناء الناتج/)).toBeVisible();
    await page.getByText('خطأ 404', { exact: true }).click();
    await expect(page.getByText(/قواعد توجيه المسارات/)).toBeVisible();
    const url = page.locator('#launch-url');
    const end = page.getByRole('button', { name: /أنهِ المسار/ });
    await page.locator('#launch-note').fill('جرّبت النجاح والرفض');
    for (const input of ['https://localhost/', 'https://u:p@student.example.org', 'https://student.example.org/?key=test']) {
      await url.fill(input);
      await page.getByRole('checkbox', { name: /تأكّدت بنفسي/ }).check();
      await expect(end).toBeDisabled();
    }
    await url.fill('https://student.example.org/demo');
    await expect(end).toBeDisabled();
    await expect(page.locator('#launch-text')).not.toHaveValue(/student\.example/);
    await page.getByRole('checkbox', { name: /تأكّدت بنفسي/ }).check();
    await end.click();
    await expect(page.locator('#launch-step')).toHaveText('أكملت تجربة موقعك كزائر');
    expect(hits).toEqual([]);
  });
}
