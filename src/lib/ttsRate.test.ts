import test from 'node:test';
import assert from 'node:assert/strict';
import { TTS_RATES, TTS_RATE_STORAGE_KEY, DEFAULT_TTS_RATE, readStoredTtsRate, storeTtsRate } from './ttsRate';

function withMockedWindow(values: Map<string, string>, run: () => void, opts: { blocked?: boolean } = {}) {
  const localStorageMock = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, String(value)); },
    removeItem: (key: string) => { values.delete(key); },
  };
  const descriptors = {
    window: Object.getOwnPropertyDescriptor(globalThis, 'window'),
    localStorage: Object.getOwnPropertyDescriptor(globalThis, 'localStorage'),
  };
  Object.defineProperty(globalThis, 'window', { value: globalThis, configurable: true });
  if (opts.blocked) {
    Object.defineProperty(globalThis, 'localStorage', {
      get() { throw new Error('Storage is blocked'); },
      configurable: true,
    });
  } else {
    Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock, configurable: true });
  }
  try {
    run();
  } finally {
    const restore = (name: 'window' | 'localStorage') => {
      const descriptor = descriptors[name];
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete (globalThis as Record<string, unknown>)[name];
    };
    restore('window');
    restore('localStorage');
  }
}

test('readStoredTtsRate falls back to the default when window is unavailable (SSR)', () => {
  assert.equal(typeof (globalThis as Record<string, unknown>).window, 'undefined');
  assert.equal(readStoredTtsRate(), DEFAULT_TTS_RATE);
});

test('readStoredTtsRate falls back to the default when no rate is stored', () => {
  withMockedWindow(new Map(), () => {
    assert.equal(readStoredTtsRate(), DEFAULT_TTS_RATE);
  });
});

test('readStoredTtsRate returns each stored rate that the player select offers', () => {
  for (const rate of TTS_RATES) {
    withMockedWindow(new Map([[TTS_RATE_STORAGE_KEY, String(rate)]]), () => {
      assert.equal(readStoredTtsRate(), rate);
    });
  }
});

test('readStoredTtsRate rejects values the player select does not offer', () => {
  for (const bogus of ['2.0', '0.5', 'fast', 'NaN', '', '1.25', 'Infinity']) {
    withMockedWindow(new Map([[TTS_RATE_STORAGE_KEY, bogus]]), () => {
      assert.equal(readStoredTtsRate(), DEFAULT_TTS_RATE, `stored value ${bogus} must not be honored`);
    });
  }
});

test('readStoredTtsRate falls back to the default when storage access throws', () => {
  withMockedWindow(new Map(), () => {
    assert.equal(readStoredTtsRate(), DEFAULT_TTS_RATE);
  }, { blocked: true });
});

test('storeTtsRate persists a rate that readStoredTtsRate reads back', () => {
  const values = new Map<string, string>();
  withMockedWindow(values, () => {
    storeTtsRate(1.5);
    assert.equal(values.get(TTS_RATE_STORAGE_KEY), '1.5');
    assert.equal(readStoredTtsRate(), 1.5);
  });
});

test('storeTtsRate stays silent when storage access throws', () => {
  withMockedWindow(new Map(), () => {
    assert.doesNotThrow(() => storeTtsRate(1.2));
  }, { blocked: true });
});
