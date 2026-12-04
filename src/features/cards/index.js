// Cards screen: the revision cards, with a note for each card and each pattern.
// A Python / Java / C++ switch and a search box on top, then one row of chips (All, Patterns, then the topics);
// tiles grouped by topic under them. A small pencil on a tile means you wrote a note there; a green check means the problem is
// solved (read from state.solves, never written), and the "Solved only" chip keeps only those cards (revision mode).
// Tapping a tile opens a bottom sheet:
//   card sheet    = the question stays pinned, the answer builds up one layer at a time (clue, idea, trap, walk-through)
//   pattern sheet = the template, its variants, the Remember text, the language trap and the problems that use it
//   both sheets have a note box near the top (note-editor.js); notes live in the app state (state.notes) and the backup.
// The deck is a big file, so it is loaded with a dynamic import only when this tab opens.
// createCardsFeature({ loadDeck }) lets tests hand in a small deck instead of the real one.
// Card and note text is only ever put on the page as text (h() text nodes), never as HTML.
import { h } from '../../ui/dom.js';
import { openSheet } from '../../ui/sheet.js';
import { icon } from '../../ui/icons.js';
import { noteKey } from '../../core/notes.js';
import { createNoteEditor } from './note-editor.js';
import { showToast } from '../../ui/toast.js';
import {
  LANGS, normalizeLang, langLabel, hueForTopic, topicsOf, groupByTopic, filterItems, hasFilter, problemsWord,
  buildCardLayers, languageTrap, revealButtonText, revealProgress, navigationList, neighbours,
  splitComment, memberItems, parseDeepLink, solvedIdSet,
} from './model.js';

// The real deck: loaded on demand, so the big file stays out of app start-up.
async function loadRealDeck() {
  const module = await import('../../cards/cards.data.js');
  return module.DECK;
}

function checkDeck(deck) {
  if (!deck || !Array.isArray(deck.cards) || !Array.isArray(deck.templates)) {
    throw new Error('The card deck is not in the expected shape.');
  }
  return deck;
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createCardsFeature({ loadDeck = loadRealDeck } = {}) {
  // "Solved only" belongs to the feature, not to one visit: it stays on while you hop between tabs, and a new app start
  // begins with it off. Nothing is stored (no setting, not in the backup).
  let solvedOnly = false;

  function mount(root, ctx) {
    const { store, actions } = ctx;

    const container = h('div', { class: 'cards' });
    root.append(container);

    let alive = true;
    let status = 'loading';   // 'loading' | 'ready' | 'error'
    let deck = null;
    let cardsById = new Map();
    let templatesById = new Map();
    let loadRun = 0;
    let query = '';
    let tab = 'cards';        // 'cards' | 'patterns'
    let topic = null;         // a topic name, or null for all topics
    let pendingLink = typeof location !== 'undefined' ? parseDeepLink(location.hash) : null;
    let sheet = null;
    let view = null;          // what the open sheet shows: { kind: 'card', id, revealed, hue } or { kind: 'pattern', id, hue }
    let lastLang = readLang();
    let lastNotes = store.get().notes;
    let lastSolves = store.get().solves;
    let solvedIds = solvedIdSet(lastSolves);
    let noteEditor = null;    // the note box of the open sheet
    let tileEls = new Map();  // note key -> { el, marker } for every tile on the grid, so a pencil can appear without redrawing
    let frame = null;

    function readLang() {
      const settings = store.get().settings;
      return normalizeLang(settings ? settings.cardLang : undefined);
    }

    // ---------- small pieces ----------

    function segmented(label, options, value, onPick, extraClass = '') {
      return h('div', { class: `segmented ${extraClass}`.trim(), role: 'radiogroup', 'aria-label': label },
        options.map((option) => {
          const active = option.value === value;
          return h('button', {
            type: 'button', role: 'radio', class: `seg${active ? ' is-active' : ''}`,
            'aria-checked': String(active), dataset: { value: String(option.value) },
            onclick: () => onPick(option.value),
          }, option.label);
        }));
    }

    function text(tag, cls, value) {
      return h(tag, { class: cls }, value);
    }

    // ---------- the screen, top to bottom ----------

    const langHost = h('div', { class: 'cards__lang' });
    const searchInput = h('input', {
      type: 'search', class: 'cards-search', placeholder: 'Search name, number or topic', 'aria-label': 'Search',
      autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search',
      oninput: () => {
        query = String(searchInput.value || '');
        renderGrid();
      },
    });
    const controlsHost = h('div', { class: 'cards__controls' });
    const gridHost = h('div', { class: 'cards__grid' });
    container.append(
      h('div', { class: 'cards__top' }, h('h1', { class: 'cards__title' }, 'Cards'), langHost),
      searchInput, controlsHost, gridHost);

    function renderLang() {
      langHost.replaceChildren(segmented('Language', LANGS, readLang(), pickLang));
    }

    async function pickLang(lang) {
      try {
        await actions.setCardLang(lang);
      } catch (error) {
        console.error(error);
        showToast({ message: 'Could not save the language. Try again.' });
      }
    }

    // One row of chips: All (every card), Patterns, then a chip for each topic that has cards.
    function items() {
      return deck ? (tab === 'cards' ? deck.cards : deck.templates) : [];
    }

    function activeTopic() {
      return tab === 'cards' && topic !== null && topicsOf(items()).includes(topic) ? topic : null;
    }

    function renderControls() {
      if (status !== 'ready') {
        controlsHost.replaceChildren();
        return;
      }
      const chosen = activeTopic();
      const chips = [
        { label: 'All', topic: '', view: 'cards', active: tab === 'cards' && chosen === null, go: () => pickChip('cards', null) },
        { label: 'Patterns', topic: '', view: 'patterns', active: tab === 'patterns', go: () => pickChip('patterns', null) },
        ...topicsOf(deck.cards).map((name) => ({
          label: name, topic: name, view: 'cards', active: tab === 'cards' && chosen === name, go: () => pickChip('cards', name),
        })),
      ];
      // "Solved only" cuts across the other chips (it keeps the topic you picked), so it sits first and looks like a switch.
      // Patterns have no solved state, so on that view it is dimmed and does nothing.
      const solvedChip = h('button', {
        type: 'button', class: `cards-chip cards-chip--solved${solvedOnly ? ' is-active' : ''}`,
        'aria-pressed': String(solvedOnly), disabled: tab !== 'cards', dataset: { filter: 'solved' },
        onclick: toggleSolvedOnly,
      }, icon('check', 16), 'Solved only');
      controlsHost.replaceChildren(
        h('div', { class: 'cards-chips', role: 'group', 'aria-label': 'Show' },
          solvedChip,
          h('span', { class: 'cards-chips__divider', 'aria-hidden': 'true' }),
          chips.map((chip) => h('button', {
            type: 'button', class: `cards-chip${chip.active ? ' is-active' : ''}${chip.view === 'patterns' ? ' cards-chip--patterns' : ''}`,
            'aria-pressed': String(chip.active), dataset: { topic: chip.topic, view: chip.view },
            onclick: chip.go,
          }, chip.label))));
    }

    function toggleSolvedOnly() {
      if (tab !== 'cards') return;
      solvedOnly = !solvedOnly;
      renderControls();
      renderGrid();
    }

    function pickChip(nextTab, nextTopic) {
      tab = nextTab;
      topic = nextTopic;
      renderControls();
      renderGrid();
    }

    function clearFilters({ includeSolved = false } = {}) {
      query = '';
      searchInput.value = '';
      topic = null;
      if (includeSolved) solvedOnly = false;
      renderControls();
      renderGrid();
    }

    // The set of solved problem numbers while "Solved only" is on and the cards are showing, otherwise null (no filter).
    function solvedFilter() {
      return tab === 'cards' && solvedOnly ? solvedIds : null;
    }

    // ---------- the grid ----------

    function stateBox(title, message, button) {
      return h('div', { class: 'cards-state' },
        text('p', 'cards-state__title', title),
        message ? text('p', 'cards-state__text', message) : null,
        button || null);
    }

    // ----- notes: the pencil on a tile, and the note box of the open sheet -----

    function noteKeyFor(kind, id) {
      return noteKey(kind === 'cards' || kind === 'card' ? 'c' : 't', id);
    }

    function storedNote(key) {
      const notes = store.get().notes;
      return notes && notes[key] ? notes[key] : null;
    }

    function noteMarker() {
      return h('span', { class: 'cards-tile__note', role: 'img', 'aria-label': 'Has a note' }, icon('pencil', 16));
    }

    // Puts a pencil on the tiles whose note now exists and takes it off the ones whose note is gone.
    function syncNoteMarkers() {
      for (const [key, entry] of tileEls) {
        const should = storedNote(key) !== null;
        if (should && !entry.marker) {
          entry.marker = noteMarker();
          entry.el.append(entry.marker);
        } else if (!should && entry.marker) {
          entry.marker.remove();
          entry.marker = null;
        }
      }
    }

    // The note box for this card or pattern. The same box is kept while the sheet redraws, so typing is never lost.
    function ensureNote(kind, id) {
      const key = noteKeyFor(kind, id);
      if (noteEditor && noteEditor.key === key) return noteEditor;
      dropNote();
      const stored = storedNote(key);
      noteEditor = createNoteEditor({ key, text: stored ? stored.text : '', save: (k, t) => actions.saveNote(k, t) });
      return noteEditor;
    }

    function dropNote() {
      if (!noteEditor) return;
      const old = noteEditor;
      noteEditor = null;
      old.destroy();
    }

    // A green check on a card whose problem is solved. Read only: the Cards tab never changes a solve.
    function solvedMarker() {
      return h('span', { class: 'cards-tile__solved', role: 'img', 'aria-label': 'Solved' }, icon('check', 16));
    }

    function tile(item, kind) {
      const isCard = kind === 'cards';
      const key = noteKeyFor(kind, item.id);
      const marker = storedNote(key) ? noteMarker() : null;
      const solved = isCard && solvedIds.has(item.id);
      const el = h('button', {
        type: 'button', class: `cards-tile${solved ? ' is-solved' : ''}`, dataset: { id: String(item.id), kind },
        onclick: () => (isCard ? openCard(item.id) : openPattern(item.id)),
      },
      text('span', 'cards-tile__id', isCard ? `#${item.id}` : item.id),
      h('span', { class: 'cards-tile__text' },
        text('span', 'cards-tile__name', item.name),
        text('span', 'cards-tile__sub', isCard ? item.subsection : problemsWord(item.members.length))),
      solved ? solvedMarker() : null,
      marker);
      tileEls.set(key, { el, marker });
      return el;
    }

    function shownItems() {
      return filterItems(items(), { query, topic: activeTopic(), solvedIds: solvedFilter() });
    }

    function renderGrid() {
      if (status === 'loading') {
        gridHost.replaceChildren(h('div', { class: 'cards-state', role: 'status' },
          text('p', 'cards-state__title', 'Loading cards…')));
        return;
      }
      if (status === 'error') {
        gridHost.replaceChildren(stateBox('The cards could not load.',
          'This can happen when you are offline and the cards were not saved on this phone yet. Connect once, then try again.',
          h('button', { type: 'button', class: 'btn btn--blue cards-retry', onclick: retry }, 'Try again')));
        return;
      }
      const filter = { query, topic: activeTopic() };
      const list = filterItems(items(), { ...filter, solvedIds: solvedFilter() });
      const word = tab === 'cards' ? 'cards' : 'patterns';
      if (list.length === 0) {
        if (solvedFilter() !== null) {
          // Revision mode with nothing to show. One button gets you out: it turns "Solved only" off and clears the rest.
          const narrowed = hasFilter(filter);
          gridHost.replaceChildren(stateBox(
            narrowed ? 'No solved cards match.' : 'No solved cards yet.',
            narrowed
              ? 'Try another word or topic, or show all the cards.'
              : 'Tick a problem as solved on the Path or on Home, and its card shows up here.',
            h('button', { type: 'button', class: 'btn btn--ghost cards-show-all', onclick: () => clearFilters({ includeSolved: true }) }, 'Show all cards')));
        } else if (hasFilter(filter)) {
          gridHost.replaceChildren(stateBox(`No ${word} match.`,
            'Try another word, a problem number, or a different topic.',
            h('button', { type: 'button', class: 'btn btn--ghost cards-clear', onclick: () => clearFilters() }, 'Clear search')));
        } else {
          gridHost.replaceChildren(stateBox(`No ${word} yet.`, 'They will show up here once they are added.'));
        }
        return;
      }
      tileEls = new Map();
      gridHost.replaceChildren(h('div', { class: 'cards-groups' },
        groupByTopic(list).map((group) => h('section', { class: `cards-group cards-group--${group.hue}`, dataset: { topic: group.topic } },
          h('div', { class: 'cards-group__head' },
            text('span', 'cards-group__name', group.topic),
            text('span', 'cards-group__count', String(group.items.length))),
          h('div', { class: 'cards-list' }, group.items.map((item) => tile(item, tab)))))));
    }

    function renderAll() {
      renderLang();
      renderControls();
      renderGrid();
    }

    // ---------- loading the deck ----------

    async function load() {
      loadRun += 1;
      const run = loadRun;
      status = 'loading';
      renderControls();
      renderGrid();
      try {
        const loaded = checkDeck(await loadDeck());
        if (!alive || run !== loadRun) return;
        deck = loaded;
        cardsById = new Map(loaded.cards.map((card) => [card.id, card]));
        templatesById = new Map(loaded.templates.map((template) => [template.id, template]));
        status = 'ready';
      } catch (error) {
        if (!alive || run !== loadRun) return;
        console.error(error);
        status = 'error';
      }
      renderControls();
      renderGrid();
      if (status === 'ready') followDeepLink();
    }

    function retry() {
      load();
    }

    // #/cards/21 opens card 21, #/cards/T4 opens pattern T4. Then the address goes back to plain #/cards,
    // so a stale link never stays. An unknown id only shows the grid.
    function followDeepLink() {
      const link = pendingLink;
      if (!link) return;
      pendingLink = null;
      // Tidy the address FIRST: the sheet adds its own history entry on top (see ui/sheet.js), so Back from it
      // closes the sheet and stays on plain #/cards.
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function') {
        history.replaceState(null, '', '#/cards');
      }
      if (link.kind === 'card') openCard(link.id);
      else openPattern(link.id);
    }

    // ---------- the sheet ----------

    // Opens a new sheet, or redraws the open one when the colour stays the same.
    function showSheet(parts, nextView, { sameSheet = false } = {}) {
      if (sameSheet && sheet && sheet.isOpen() && view && view.hue === nextView.hue) {
        sheet.update(parts);
        view = nextView;
        return;
      }
      // Forget the old sheet BEFORE opening the new one. Opening closes the old one, which calls its onClose; that
      // must not drop the note box, because by now it is the new one, already built into `parts`.
      sheet = null;
      view = null;
      const created = openSheet({
        ...parts, hue: nextView.hue,
        onClose: () => { if (sheet === created) { sheet = null; view = null; dropNote(); } },
      });
      sheet = created;
      view = nextView;
    }

    function scrollBodyToTop() {
      const body = sheet && sheet.el.querySelector('.sheet__body');
      if (body) body.scrollTop = 0;
    }

    function scrollNewLayerIntoView() {
      const fresh = sheet && sheet.el.querySelector('.is-new');
      if (fresh && typeof fresh.scrollIntoView === 'function') {
        fresh.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' });
      }
    }

    // ----- code and text pieces -----

    function codeBlock(lines, label) {
      return h('pre', { class: 'cards-code', role: 'group', tabindex: '0', 'aria-label': label },
        lines.map((line) => {
          const { code, comment } = splitComment(line);
          return h('span', { class: 'cards-code__line' }, code, comment ? text('span', 'cards-code__comment', comment) : null);
        }));
    }

    function trapBox(label, body) {
      return h('div', { class: 'cards-langtrap' },
        text('span', 'cards-langtrap__label', label),
        text('p', 'cards-prose', body));
    }

    function layerElement(layer, isNew) {
      const cls = `cards-layer cards-layer--${layer.key}${isNew ? ' is-new' : ''}`;
      const title = text('h3', 'cards-layer__title', layer.title);
      if (layer.key === 'clue') return h('section', { class: cls }, title, text('p', 'cards-prose', layer.text));
      if (layer.key === 'idea') {
        const plain = layer.rows.filter((row) => !row.cost);
        const cost = layer.rows.filter((row) => row.cost);
        return h('section', { class: cls }, title,
          plain.map((row) => h('div', { class: 'cards-row' },
            row.label ? text('span', 'cards-row__label', row.label) : null,
            text('p', 'cards-prose', row.text))),
          cost.length > 0
            ? h('div', { class: 'cards-cost' }, cost.map((row) => h('div', { class: 'cards-row' },
              text('span', 'cards-row__label', row.label), text('p', 'cards-prose', row.text))))
            : null);
      }
      if (layer.key === 'trap') {
        return h('section', { class: cls }, title,
          layer.text ? text('p', 'cards-prose', layer.text) : null,
          layer.langTrap ? trapBox(`Language trap · ${layer.langTrap.label}`, layer.langTrap.text) : null);
      }
      // steps
      return h('section', { class: cls }, title,
        layer.lines.length > 0 ? h('ol', { class: 'cards-steps' }, layer.lines.map((line) => text('li', '', line))) : null,
        layer.pseudo.length > 0 ? codeBlock(layer.pseudo, 'Pseudocode') : null);
    }

    // ----- card sheet -----

    function cardParts(card, revealed, justRevealed) {
      const layers = buildCardLayers(card, readLang());
      const done = Math.min(revealed, layers.length);
      const template = card.template ? templatesById.get(card.template) : null;
      const list = navigationList(shownItems(), deck.cards, card.id);
      const { prev, next } = neighbours(list, card.id);
      const mainText = revealButtonText(layers, done);

      const pinned = [
        text('p', 'cards-prose cards-question', card.question),
        card.example ? text('div', 'cards-example', card.example) : null,
        template
          ? h('button', { type: 'button', class: 'btn btn--ghost cards-pattern-btn', onclick: () => openPattern(template.id) },
            `Pattern first: ${template.name}`)
          : null,
      ];

      const note = ensureNote('card', card.id);
      const body = [
        text('p', 'cards-aloud', 'Say your idea out loud before you reveal anything'),
        note.el,
        h('div', { class: 'cards-layers' },
          layers.slice(0, done).map((layer, i) => layerElement(layer, justRevealed && i === done - 1))),
      ];

      const stepButton = (label, aria, target) => h('button', {
        type: 'button', class: 'btn btn--ghost cards-step', 'aria-label': aria, disabled: target === null,
        onclick: () => { if (target) openCard(target.id, { inSheet: true }); },
      }, label);
      const mainButton = mainText === ''
        ? h('button', { type: 'button', class: 'btn btn--ghost cards-main', disabled: true }, 'Nothing more to show')
        : h('button', {
          type: 'button', class: `btn ${done >= layers.length ? 'btn--blue' : 'btn--green'} cards-main`,
          onclick: () => advance(card.id),
        }, mainText);
      const footer = h('div', { class: 'cards-footer' },
        stepButton('‹', 'Previous card', prev), mainButton, stepButton('›', 'Next card', next));

      return {
        label: `#${card.id} · ${card.topic}`, title: card.name, subtitle: card.subsection,
        progress: revealProgress(layers, done), pinned, body, footer,
      };
    }

    function openCard(id, { inSheet = false } = {}) {
      const card = cardsById.get(id);
      if (!card) return false;
      const parts = cardParts(card, 0, false);
      showSheet(parts, { kind: 'card', id, revealed: 0, hue: hueForTopic(card.topic) }, { sameSheet: inSheet });
      scrollBodyToTop();
      return true;
    }

    // The main button: reveal the next layer, or start over after the last one.
    function advance(id) {
      if (!view || view.kind !== 'card' || view.id !== id) return;
      const card = cardsById.get(id);
      const layers = buildCardLayers(card, readLang());
      if (layers.length === 0) return;
      if (view.revealed >= layers.length) {
        view = { ...view, revealed: 0 };
        sheet.update(cardParts(card, 0, false));
        scrollBodyToTop();
        return;
      }
      view = { ...view, revealed: view.revealed + 1 };
      sheet.update(cardParts(card, view.revealed, true));
      scrollNewLayerIntoView();
    }

    // ----- pattern sheet -----

    function patternParts(template) {
      const lang = readLang();
      const members = memberItems(template, cardsById);
      const trap = languageTrap(template.bites, lang);
      const sections = [];

      if (template.pseudo.length > 0) {
        sections.push(h('section', { class: 'cards-section' },
          text('h3', 'cards-section__title', 'Template'), codeBlock(template.pseudo, 'Template pseudocode')));
      }
      for (const variant of template.variants) {
        sections.push(h('section', { class: 'cards-section cards-variant' },
          text('h3', 'cards-section__title', variant.label), codeBlock(variant.pseudo, `${variant.label} pseudocode`)));
      }
      if (template.notes && template.notes.trim() !== '') {
        sections.push(h('section', { class: 'cards-section cards-remember' },
          text('h3', 'cards-section__title', 'Remember'), text('p', 'cards-prose', template.notes.trim())));
      }
      if (trap) {
        sections.push(h('section', { class: 'cards-section' }, trapBox(`Language trap · ${langLabel(lang)}`, trap)));
      }
      sections.push(h('section', { class: 'cards-section cards-members-box' },
        text('h3', 'cards-section__title', 'Problems that use it'),
        h('div', { class: 'cards-members' }, members.map((member) => (member.hasCard
          ? h('button', {
            type: 'button', class: 'btn btn--ghost cards-member', dataset: { id: String(member.id) },
            onclick: () => openCard(member.id),
          }, `#${member.id} · ${member.name}`)
          : text('span', 'cards-member--plain', `#${member.id}`))))));

      return {
        label: `PATTERN ${template.id} · ${template.topic}`, title: template.name, subtitle: problemsWord(template.members.length),
        progress: null,
        pinned: [text('span', 'cards-pinned__label', 'Use when'), text('p', 'cards-prose', template.useWhen)],
        body: [ensureNote('pattern', template.id).el, h('div', { class: 'cards-layers' }, sections)],
        footer: null,
      };
    }

    function openPattern(id) {
      const template = templatesById.get(id);
      if (!template) return false;
      showSheet(patternParts(template), { kind: 'pattern', id, hue: hueForTopic(template.topic) });
      scrollBodyToTop();
      return true;
    }

    // The language changed (from the switch, or from outside): redraw what shows the language trap.
    function redrawSheet() {
      if (!sheet || !sheet.isOpen() || !view) return;
      if (view.kind === 'card') {
        const card = cardsById.get(view.id);
        if (card) sheet.update(cardParts(card, view.revealed, false));
      } else {
        const template = templatesById.get(view.id);
        if (template) sheet.update(patternParts(template));
      }
    }

    // ---------- keeping up with the store ----------

    function onStore() {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (!alive) return;
        const solves = store.get().solves;
        if (solves !== lastSolves) {
          lastSolves = solves;
          solvedIds = solvedIdSet(solves);
          renderGrid(); // checks appear or go, and "Solved only" may now show a different list
        }
        const notes = store.get().notes;
        if (notes !== lastNotes) {
          lastNotes = notes;
          syncNoteMarkers();
        }
        const lang = readLang();
        if (lang === lastLang) return;
        lastLang = lang;
        renderLang();
        redrawSheet();
      });
    }

    const unsubscribe = store.subscribe(onStore);
    renderLang();
    load();

    return function unmount() {
      alive = false;
      unsubscribe();
      if (sheet && sheet.isOpen()) sheet.close();
      dropNote();
    };
  }

  return { id: 'cards', label: 'Cards', icon: 'cards', mount };
}

export default createCardsFeature();
