import type { Page } from '@playwright/test';

// The homepage catalog opens collapsed to the first nine topics by design.
// Expand it so specs that look up a topic card by title see the full registry.
export async function expandCatalogIfCollapsed(page: Page) {
  const expander = page.getByRole('button', { name: /^عرض باقي المواضيع/ });
  if (await expander.isVisible()) {
    await expander.click();
  }
}
