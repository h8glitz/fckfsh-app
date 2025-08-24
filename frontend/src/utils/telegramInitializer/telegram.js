import { TIMERS } from './config';
import { removeCloseButton } from './dom';

export const getTG = () => window.Telegram?.WebApp;

export const readyAndExpand = () => {
  const tg = getTG();
  if (!tg) return null;
  try {
    tg.ready?.();
    tg.disableClosingConfirmation?.();
    tg.expand?.();
    return tg;
  } catch { return tg; }
};

export const keepExpanded = () => {
  const tg = getTG();
  if (!tg) return null;
  const id = setInterval(() => {
    try {
      if (!tg.isExpanded) tg.expand();
      removeCloseButton();
    } catch {}
  }, TIMERS.KEEP_EXPANDED_INTERVAL);
  tg.onEvent?.('viewportChanged', () => {
    try {
      if (!tg.isExpanded) tg.expand();
      removeCloseButton();
    } catch {}
  });
  return id;
};

export const showBackButton = () => {
  const tg = getTG();
  if (!tg?.BackButton) return;
  try {
    tg.BackButton.show();
    tg.BackButton.onClick?.(() => window.history.back());
  } catch {}
};