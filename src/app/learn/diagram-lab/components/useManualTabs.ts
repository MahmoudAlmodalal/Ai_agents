import { useId, useState, type FocusEvent, type KeyboardEvent } from 'react';

/** Move focus with arrows without mounting a potentially expensive panel. */
export function useManualTabs<Key extends string>(selected: Key, select: (key: Key) => void) {
  const prefix = useId();
  const [focused, setFocused] = useState<Key | null>(null);
  const tabId = (key: Key) => `${prefix}-tab-${key}`;
  const panelId = (key: Key) => `${prefix}-panel-${key}`;

  return {
    list: {
      role: 'tablist' as const,
      onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > button[role="tab"]'));
        const index = tabs.findIndex(tab => tab === event.target);
        if (index < 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

        const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
        let next: number;
        switch (event.key) {
          case 'Home': next = 0; break;
          case 'End': next = tabs.length - 1; break;
          case 'ArrowLeft': next = index + (rtl ? 1 : -1); break;
          case 'ArrowRight': next = index + (rtl ? -1 : 1); break;
          default: return;
        }
        event.preventDefault();
        tabs[(next + tabs.length) % tabs.length]?.focus();
      },
      onBlur(event: FocusEvent<HTMLDivElement>) {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
      },
    },
    tab(key: Key) {
      return {
        type: 'button' as const,
        role: 'tab' as const,
        id: tabId(key),
        'aria-controls': panelId(key),
        'aria-selected': key === selected,
        tabIndex: key === (focused ?? selected) ? 0 : -1,
        onFocus: () => setFocused(key),
        onClick: () => select(key),
      };
    },
    panel(key: Key) {
      return {
        role: 'tabpanel' as const,
        id: panelId(key),
        'aria-labelledby': tabId(key),
        tabIndex: key === selected ? 0 : -1,
        hidden: key !== selected,
      };
    },
    focusTab(key: Key) {
      document.getElementById(tabId(key))?.focus();
    },
  };
}
