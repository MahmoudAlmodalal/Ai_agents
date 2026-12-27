import { expect, type Locator } from '@playwright/test';

type Reading = { text: string; ratio: number; foreground: number[]; background: number[] };

// Measure the declared foreground against the actual composited CSS fills in
// Chromium, including color-mix/alpha chips. This is a targeted text check,
// not a pixel-based audit of diagrams, images, gradients or the whole site.
async function measureText(target: Locator, kind: 'text' | 'placeholder'): Promise<Reading[]> {
  return target.evaluateAll((elements, kind) => {
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgba = (value: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data);
    };
    function composite(top: number[], bottom: number[]) {
      const alpha = top[3] / 255;
      return [...top.slice(0, 3).map((channel, index) => alpha * channel + (1 - alpha) * bottom[index]), 255];
    }
    function luminance(color: number[]) {
      return color.slice(0, 3).map(channel => channel / 255)
        .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
        .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
    }
    return elements.filter(element => {
      if (!element.getClientRects().length) return false;
      if (kind === 'placeholder') {
        const field = element as HTMLInputElement | HTMLTextAreaElement;
        return Boolean(field.placeholder && !field.value && !field.disabled && !field.readOnly);
      }
      return Boolean(element.textContent?.trim());
    }).map(element => {
      const layers: number[][] = [];
      for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        if (style.backgroundImage !== 'none' || Number(style.opacity) !== 1) {
          throw new Error('Unsupported image/opacity on measured surface: ' + ancestor.tagName);
        }
        const fill = rgba(style.backgroundColor);
        layers.unshift(fill);
        if (fill[3] === 255) break;
      }
      const background = layers.reduce((bottom, top) => composite(top, bottom), [255, 255, 255, 255]);
      const style = getComputedStyle(element, kind === 'placeholder' ? '::placeholder' : null);
      const color = rgba(style.color);
      if (kind === 'placeholder') color[3] *= Number(style.opacity);
      const foreground = composite(color, background);
      const fg = luminance(foreground);
      const bg = luminance(background);
      return { text: (kind === 'placeholder' ? (element as HTMLInputElement | HTMLTextAreaElement).placeholder : element.textContent!.trim()).slice(0, 120), ratio: (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05), foreground, background };
    });
  }, kind);
}

export async function assertReadable(target: Locator, label: string, kind: 'text' | 'placeholder' = 'text') {
  await expect(target.first(), label).toBeVisible();
  let readings: Reading[] = [];
  await expect.poll(async () => {
    readings = await measureText(target, kind);
    return readings.length ? readings.filter(item => item.ratio < 4.5) : ['no visible text'];
  }, { message: label + ' small text contrast (unrounded ratio >= 4.5)' }).toEqual([]);
  console.log(label + ': min ' + Math.min(...readings.map(item => item.ratio)).toFixed(2) + ' across ' + readings.length + ' text items');
}
