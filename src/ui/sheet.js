// A bottom sheet: slides up over the screen with a title, a scrolling body and a fixed footer.
//   const sheet = openSheet({ label, title, subtitle, progress, body, footer, pinned, hue, onClose });
//   hue = a topic colour name ('green', 'purple', 'teal', 'pink', 'blue'): the sheet and its progress bar wear it.
//   pinned = an element or a list of elements (optional; empty entries are skipped). It shows between the header and the scrolling body
//            and stays put while the body scrolls. Without it the sheet is built exactly as before.
//   sheet.update({ title, body, pinned, ... })  // redraw parts; the body keeps its scroll position
//   sheet.close();  sheet.isOpen();
// Closes with the X button, a tap on the dark background, the Escape key, a swipe down, or Back (Android's Back button
// and the browser's). Back closes the sheet and stays on the same screen.
// How Back works: an open sheet owns ONE history entry with the SAME address, so the router sees no change. Back
// removes that entry and the sheet closes. Closing the sheet any other way removes the entry itself, so nothing
// is left behind. A sheet that replaces another one takes over its entry.
// Only one sheet is open at a time. Toasts move to the top while a sheet is open (CSS: .has-sheet).
import { h } from './dom.js';

const CLOSE_MS = 220;
const SWIPE_CLOSE_PX = 90;

let active = null;
let counter = 0;

// ---------- the history entry that lets Back close the sheet ----------

const MARK = 'dsaSheet';       // in history.state: "this entry belongs to a sheet"
let steppingBack = false;      // we called history.back() ourselves and the browser has not got there yet
let watchedWindow = null;

function hasHistory() {
  return typeof history !== 'undefined' && typeof history.pushState === 'function' && typeof history.back === 'function'
    && typeof window !== 'undefined' && typeof window.addEventListener === 'function';
}

const isSheetState = (state) => Boolean(state && state[MARK]);

function addEntry() {
  if (!isSheetState(history.state)) history.pushState({ [MARK]: true }, '');
}

function stepBack() {
  steppingBack = true;
  history.back();
}

function onPopState(event) {
  if (steppingBack) {
    // Our own history.back() has arrived. A sheet opened in the meantime still needs its entry.
    steppingBack = false;
    if (active) addEntry();
  } else if (isSheetState(event.state)) {
    // Landed on the entry of a sheet that is long gone (the app moved to another screen from inside it,
    // like "Open card" on the Path). Step over it, so this Back does not seem to do nothing.
    if (!active) stepBack();
  } else if (active) {
    active.close();            // Back: the sheet's entry is already gone, so close() has nothing to remove
  }
}

// Called when a sheet opens. While our own history.back() is on its way, the entry is added when it arrives.
function claimEntry() {
  if (!hasHistory()) return;
  if (watchedWindow !== window) {
    watchedWindow = window;
    steppingBack = false;
    window.addEventListener('popstate', onPopState);
  }
  if (!steppingBack) addEntry();
}

// Called when a sheet is closed by anything but a replacing sheet. Only removes an entry we are really standing on.
function releaseEntry() {
  if (!hasHistory() || steppingBack) return;
  if (isSheetState(history.state)) stepBack();
}

function asList(value) {
  if (value === null || value === undefined || value === false) return [];
  return Array.isArray(value) ? value : [value];
}

export function openSheet({ label = '', title = '', subtitle = '', progress = null, body = null, footer = null, pinned = null, hue = null, onClose = null } = {}) {
  if (active) active.replace();
  counter += 1;
  const titleId = `sheet-title-${counter}`;
  let open = true;
  let drag = null;

  const labelEl = h('div', { class: 'label sheet__label' });
  const titleEl = h('h2', { class: 'sheet__title', id: titleId });
  const subtitleEl = h('p', { class: 'sheet__subtitle' });
  const barFill = h('div', { class: 'sheet__bar-fill' });
  const barEl = h('div', { class: 'sheet__bar', 'aria-hidden': 'true' }, barFill);
  const closeBtn = h('button', { class: 'sheet__close', type: 'button', 'aria-label': 'Close', onclick: () => close() }, '✕');
  const bodyEl = h('div', { class: 'sheet__body' });
  // The pinned slot only exists in the page while it has something in it, so a sheet that never uses it is unchanged.
  const pinnedEl = h('div', { class: 'sheet__pinned' });
  let pinnedShown = false;
  const footerEl = h('div', { class: 'sheet__footer' });

  const grab = h('div', { class: 'sheet__grab' },
    h('div', { class: 'sheet__handle', 'aria-hidden': 'true' }),
    h('div', { class: 'sheet__head' },
      h('div', { class: 'sheet__head-text' }, labelEl, titleEl, subtitleEl),
      closeBtn),
    barEl);

  const panel = h('div', { class: hue ? `sheet sheet--${hue}` : 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
    grab, bodyEl, footerEl);
  const backdrop = h('div', { class: 'sheet-backdrop', onclick: () => close() });
  const layer = h('div', { class: 'sheet-layer' }, backdrop, panel);

  // Puts the pinned slot between the header and the body, or takes it out. Only called when that changes,
  // because moving the body element would reset its scroll position.
  function showPinned(on) {
    if (on === pinnedShown) return;
    pinnedShown = on;
    panel.replaceChildren(...(on ? [grab, pinnedEl, bodyEl, footerEl] : [grab, bodyEl, footerEl]));
  }

  function update(parts = {}) {
    if (parts.label !== undefined) labelEl.replaceChildren(parts.label);
    if (parts.title !== undefined) titleEl.replaceChildren(parts.title);
    if (parts.subtitle !== undefined) subtitleEl.replaceChildren(parts.subtitle);
    if (parts.progress !== undefined) {
      if (parts.progress === null) {
        barEl.classList.add('is-hidden');
      } else {
        barEl.classList.remove('is-hidden');
        const percent = Math.round(Math.max(0, Math.min(1, parts.progress)) * 100);
        barFill.style.width = `${percent}%`;
      }
    }
    if (parts.pinned !== undefined) {
      const items = asList(parts.pinned).filter((item) => item !== null && item !== undefined && item !== false);
      pinnedEl.replaceChildren(...items);
      showPinned(items.length > 0);
    }
    if (parts.body !== undefined) {
      const scrollTop = bodyEl.scrollTop;
      bodyEl.replaceChildren(...asList(parts.body));
      bodyEl.scrollTop = scrollTop;
    }
    if (parts.footer !== undefined) {
      const items = asList(parts.footer);
      footerEl.replaceChildren(...items);
      if (items.length === 0) footerEl.classList.add('is-hidden');
      else footerEl.classList.remove('is-hidden');
    }
  }

  function onKeydown(event) {
    if (event && event.key === 'Escape') close();
  }

  // keepEntry: another sheet is taking this one's place, and its history entry with it.
  function close({ keepEntry = false } = {}) {
    if (!open) return;
    open = false;
    if (active === controller) active = null;
    if (typeof document.removeEventListener === 'function') document.removeEventListener('keydown', onKeydown);
    document.body.classList.remove('has-sheet');
    layer.classList.add('is-leaving');
    setTimeout(() => layer.remove(), CLOSE_MS);
    if (!keepEntry) releaseEntry();
    if (onClose) onClose();
  }

  // Swipe down on the header to close. Buttons inside the header are left alone.
  function insideButton(event) {
    const target = event && event.target;
    return Boolean(target && typeof target.closest === 'function' && target.closest('button'));
  }
  grab.addEventListener('pointerdown', (event) => {
    if (insideButton(event)) return;
    drag = { startY: event.clientY, dy: 0, captured: false };
  });
  grab.addEventListener('pointermove', (event) => {
    if (!drag) return;
    drag.dy = Math.max(0, event.clientY - drag.startY);
    if (drag.dy > 6 && !drag.captured) {
      drag.captured = true;
      if (typeof grab.setPointerCapture === 'function') grab.setPointerCapture(event.pointerId);
    }
    if (drag.captured) {
      panel.style.transition = 'none';
      panel.style.transform = `translateY(${drag.dy}px)`;
    }
  });
  const endDrag = () => {
    if (!drag) return;
    const { dy } = drag;
    drag = null;
    if (dy > SWIPE_CLOSE_PX) {
      close();
    } else {
      panel.style.transition = '';
      panel.style.transform = '';
    }
  };
  grab.addEventListener('pointerup', endDrag);
  grab.addEventListener('pointercancel', endDrag);

  const controller = { el: layer, update, close: () => close(), replace: () => close({ keepEntry: true }), isOpen: () => open };

  update({ label, title, subtitle, progress, body, footer, pinned });
  document.body.append(layer);
  document.body.classList.add('has-sheet');
  if (typeof document.addEventListener === 'function') document.addEventListener('keydown', onKeydown);
  if (typeof closeBtn.focus === 'function') closeBtn.focus({ preventScroll: true });
  active = controller;
  claimEntry();
  return controller;
}
