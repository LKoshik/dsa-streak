// A note box for one card or one pattern. Plain text only, saved by itself.
//   const note = createNoteEditor({ key: 'c:21', text: 'what I wrote before', save: (key, text) => actions.saveNote(key, text) });
//   sheetBody.append(note.el);   note.destroy();   // destroy() saves anything still waiting, then stops listening
// What it looks like:
//   no note      -> a small "Add a note" bar
//   has a note   -> folded up: a "Note" row with an arrow. The row opens and closes it. Open, the whole note shows,
//                   and a tap on the note text edits it. A new box (a new sheet, another card) always starts folded up.
//   editing      -> a text box, a status ("Saving...", "Saved") and a Done button; Done goes back to the open note
// Opening and closing the note never saves or changes anything.
// When it saves: about a second after you stop typing, when the box loses focus, on Done, when the sheet
// closes or moves to another card (destroy), and when the phone hides the app (so switching apps cannot lose text).
// Saves go one after the other, so the last thing typed is always the last thing saved.
// The text is only ever put on the page as text (never as HTML).
import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { MAX_NOTE_CHARS } from '../../core/notes.js';

export const SAVE_DELAY_MS = 900;
const COUNTER_FROM = Math.floor(MAX_NOTE_CHARS * 0.9);

let boxes = 0;   // gives every note box its own id, for aria-controls

export function createNoteEditor({ key, text = '', save, delay = SAVE_DELAY_MS }) {
  let current = typeof text === 'string' ? text : '';   // what the box holds right now
  let savedText = current;                               // what the database last said yes to
  let editing = false;
  let expanded = false;                                  // is a saved note open? (always folded up at the start)
  boxes += 1;
  const panelId = `cards-note-panel-${boxes}`;
  let timer = null;
  let chain = Promise.resolve();
  let status = 'idle';                                   // 'idle' | 'pending' | 'saved' | 'error' | 'long'
  let destroyed = false;

  const root = h('div', { class: 'cards-note' });
  let textarea = null;
  let statusEl = null;
  let counterEl = null;

  const hasText = () => current.trim() !== '';

  // ---------- saving ----------

  function setStatus(next) {
    status = next;
    if (!statusEl) return;
    statusEl.textContent = { idle: '', pending: 'Saving…', saved: 'Saved', error: 'Could not save yet. Tap Done to try again.', long: 'Too long to save.' }[next];
    statusEl.className = `cards-note__status${next === 'error' || next === 'long' ? ' is-bad' : ''}${next === 'saved' ? ' is-good' : ''}`;
  }

  // Queues one save of whatever the box holds now. Returns a promise that ends when it has been tried.
  function enqueue() {
    if (current === savedText && status !== 'error') return chain;
    const value = current;
    chain = chain.then(async () => {
      try {
        const ok = await save(key, value);
        if (ok) {
          savedText = value;
          if (current === value) setStatus('saved');
        } else {
          setStatus(value.length > MAX_NOTE_CHARS ? 'long' : 'error');
        }
      } catch (error) {
        console.error(error);
        setStatus('error');
      }
    });
    return chain;
  }

  function flush() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    return enqueue();
  }

  function schedule() {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      enqueue();
    }, delay);
  }

  // ---------- drawing ----------

  function draw() {
    textarea = null;
    statusEl = null;
    counterEl = null;
    if (editing) {
      textarea = h('textarea', {
        class: 'cards-note__input', rows: '4', maxlength: String(MAX_NOTE_CHARS), 'aria-label': 'Your note',
        placeholder: 'Your note: a hint in your own words, a mistake to avoid…', spellcheck: 'true',
        oninput: onInput, onblur: () => { flush(); },
      });
      textarea.value = current;
      statusEl = h('span', { class: 'cards-note__status', role: 'status', 'aria-live': 'polite' });
      counterEl = h('span', { class: 'cards-note__counter' });
      root.replaceChildren(
        h('div', { class: 'cards-note__head' }, h('span', { class: 'cards-note__label' }, icon('pencil', 14), 'Your note')),
        textarea,
        h('div', { class: 'cards-note__foot' },
          h('div', { class: 'cards-note__meta' }, statusEl, counterEl),
          h('button', { type: 'button', class: 'btn btn--ghost cards-note__done', onclick: done }, 'Done')));
      setStatus(status);
      updateCounter();
    } else if (hasText()) {
      root.replaceChildren(noteView());
    } else {
      root.replaceChildren(h('button', { type: 'button', class: 'cards-note__add', onclick: edit }, icon('pencil', 16), 'Add a note'));
    }
  }

  // A saved note: the "Note" row, and under it the note itself. The note is hidden by CSS while folded up.
  // Opening and closing only flips a class on the same elements, so the motion can run and nothing is redrawn or saved.
  function noteView() {
    const toggle = h('button', {
      type: 'button', class: 'cards-note__toggle', 'aria-expanded': String(expanded), 'aria-controls': panelId,
      onclick: () => {
        expanded = !expanded;
        toggle.setAttribute('aria-expanded', String(expanded));
        box.classList.toggle('is-open', expanded);
      },
    }, h('span', { class: 'cards-note__label' }, 'Note'), icon('chevron-down', 20));
    // The note text is itself the way to edit it. The hidden words tell a screen reader what a press does,
    // without replacing the note text it reads out (an aria-label would do that).
    const panel = h('div', { class: 'cards-note__panel', id: panelId },
      h('div', { class: 'cards-note__clip' },
        h('button', { type: 'button', class: 'cards-note__body', onclick: edit },
          h('span', { class: 'cards-note__text' }, current),
          h('span', { class: 'sr-only' }, ' Edit note'))));
    const box = h('div', { class: `cards-note__box${expanded ? ' is-open' : ''}` }, toggle, panel);
    return box;
  }

  function updateCounter() {
    if (!counterEl) return;
    counterEl.textContent = current.length >= COUNTER_FROM ? `${current.length} / ${MAX_NOTE_CHARS}` : '';
  }

  function onInput() {
    current = String(textarea.value || '');
    setStatus('pending');
    updateCounter();
    schedule();
  }

  function edit() {
    if (editing) return;
    editing = true;
    draw();
    if (typeof textarea.focus === 'function') textarea.focus();
  }

  function done() {
    flush();
    editing = false;
    expanded = true;       // show what was just written
    setStatus('idle');
    draw();
  }

  // ---------- the phone hides the app ----------

  function onHide() {
    const hidden = typeof document !== 'undefined' && (document.hidden === true || document.visibilityState === 'hidden');
    if (hidden) flush();
  }
  const hasDocListener = typeof document !== 'undefined' && typeof document.addEventListener === 'function';
  const hasWindowListener = typeof window !== 'undefined' && window && typeof window.addEventListener === 'function';
  if (hasDocListener) document.addEventListener('visibilitychange', onHide);
  if (hasWindowListener) window.addEventListener('pagehide', flush);

  function destroy() {
    if (destroyed) return chain;
    destroyed = true;
    if (hasDocListener && typeof document.removeEventListener === 'function') document.removeEventListener('visibilitychange', onHide);
    if (hasWindowListener && typeof window.removeEventListener === 'function') window.removeEventListener('pagehide', flush);
    return flush();
  }

  draw();
  return { key, el: root, flush, destroy, getText: () => current, isEditing: () => editing, isExpanded: () => expanded };
}
