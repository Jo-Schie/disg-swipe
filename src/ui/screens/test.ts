/**
 * The swipe test. One card at a time:
 *  - statement cards: swipe right = agree, left = disagree; the further, the
 *    stronger (4/5 resp. 2/1); swipe up = "partly" (3). Or tap one of 5 buttons.
 *  - "this or that" cards: swipe towards an option or tap it.
 * Keyboard: 1–5, ←/→ (Shift = strong), ↑ = partly, Backspace = undo, Esc = quit.
 */
import { go } from '../../app/router';
import { finishTest, state, t, testInProgress } from '../../app/state';
import type { Card } from '../../core/deck';
import { PAIR_ITEMS } from '../../core/items';
import type { Dim, LikertValue } from '../../core/types';
import { fmt } from '../../i18n';
import { esc, reducedMotion, sleep, vibrate } from '../dom';

const MILESTONES = [12, 18, 30];
/** Fraction of the card width a drag must exceed to count as an answer / a strong answer. */
const COMMIT = 0.22;
const STRONG = 0.55;

type Choice = { kind: 'likert'; value: LikertValue } | { kind: 'pair'; side: 'left' | 'right' };

export function renderTest(view: HTMLElement): (() => void) | void {
  if (!testInProgress()) {
    go(state.result ? '#/result' : '#/');
    return;
  }
  const m = t();
  let busy = false;

  view.innerHTML = `
  <section class="test">
    <div class="test-top">
      <button type="button" class="icon-btn" data-act="quit" aria-label="${esc(m.test.quit)}" title="${esc(m.test.quit)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${state.deck.length}">
        <div class="progress-bar"></div>
      </div>
      <span class="progress-text" aria-live="polite"></span>
      <button type="button" class="icon-btn" data-act="undo" aria-label="${esc(m.test.undo)}" title="${esc(m.test.undo)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button>
    </div>
    <p class="context-reminder">${esc(m.test.contextReminder[state.context])}</p>
    <div class="stack-wrap">
      <div class="milestone" aria-live="polite"></div>
      <div class="stack"></div>
    </div>
    <div class="answers"></div>
    <p class="hint"></p>
    <p class="kbd-hint">${esc(m.test.keyboardHint)}</p>
  </section>`;

  const stack = view.querySelector<HTMLElement>('.stack')!;
  const answers = view.querySelector<HTMLElement>('.answers')!;
  const hint = view.querySelector<HTMLElement>('.hint')!;
  const kbdHint = view.querySelector<HTMLElement>('.kbd-hint')!;
  const bar = view.querySelector<HTMLElement>('.progress-bar')!;
  const progress = view.querySelector<HTMLElement>('.progress')!;
  const progressText = view.querySelector<HTMLElement>('.progress-text')!;
  const undoBtn = view.querySelector<HTMLButtonElement>('[data-act="undo"]')!;
  const milestone = view.querySelector<HTMLElement>('.milestone')!;

  const cardHtml = (card: Card, cls: string): string => {
    if (card.kind === 'likert') {
      return `<div class="swipe-card ${cls}" data-kind="likert">
        <span class="card-prompt">${esc(m.test.likertPrompt)}</span>
        <p class="card-text">${esc(m.likert[card.id])}</p>
        <span class="stamp" aria-hidden="true"></span>
      </div>`;
    }
    const def = PAIR_ITEMS.find((p) => p.id === card.id)!;
    const text = m.pairs[card.id];
    const textFor = (d: Dim) => (d === def.a ? text.a : text.b);
    return `<div class="swipe-card pair ${cls}" data-kind="pair">
      <span class="card-prompt">${esc(m.test.pairPrompt)}</span>
      <div class="pair-options">
        <button type="button" class="pair-opt" data-side="left"><span>${esc(textFor(card.left))}</span></button>
        <span class="pair-or">${esc(m.test.or)}</span>
        <button type="button" class="pair-opt" data-side="right"><span>${esc(textFor(card.right))}</span></button>
      </div>
    </div>`;
  };

  const answersHtml = (card: Card): string => {
    if (card.kind === 'pair') return '';
    const current = state.answers.likert[card.id];
    return `<div class="scale" role="group" aria-label="${esc(m.test.likertPrompt)}">
      ${m.test.scale
        .map(
          (label, i) => `<button type="button" class="scale-btn s${i + 1}${current === i + 1 ? ' is-selected' : ''}" data-value="${i + 1}">
            <span class="scale-dot" aria-hidden="true"></span><span class="scale-label">${esc(label)}</span>
          </button>`,
        )
        .join('')}
    </div>`;
  };

  function update(enterFrom: 'right' | 'left' = 'right'): void {
    const card = state.deck[state.index]!;
    const next = state.deck[state.index + 1];
    stack.innerHTML =
      (next ? cardHtml(next, 'is-next') : '') + cardHtml(card, `is-current enter-${enterFrom}`);
    answers.innerHTML = answersHtml(card);
    hint.textContent = card.kind === 'likert' ? m.test.swipeHintLikert : m.test.swipeHintPair;
    kbdHint.textContent = card.kind === 'likert' ? m.test.keyboardHint : m.test.keyboardHintPair;
    const n = state.index + 1;
    bar.style.width = `${(state.index / state.deck.length) * 100}%`;
    progress.setAttribute('aria-valuenow', String(state.index));
    progressText.textContent = fmt(m.test.progress, { n, total: state.deck.length });
    undoBtn.disabled = state.index === 0;
    bindCard(stack.querySelector<HTMLElement>('.is-current')!, card);
  }

  // ---------------------------------------------------------------- answering

  async function commit(card: Card, choice: Choice, el: HTMLElement): Promise<void> {
    if (busy) return;
    busy = true;
    vibrate(choice.kind === 'likert' && (choice.value === 1 || choice.value === 5) ? 14 : 8);

    if (choice.kind === 'likert' && card.kind === 'likert') {
      state.answers.likert[card.id] = choice.value;
      answers.querySelector(`[data-value="${choice.value}"]`)?.classList.add('is-selected');
    } else if (choice.kind === 'pair' && card.kind === 'pair') {
      state.answers.pairs[card.id] = choice.side === 'left' ? card.left : card.right;
      el.querySelector(`[data-side="${choice.side}"]`)?.classList.add('is-chosen');
    }

    const dir =
      choice.kind === 'pair' ? (choice.side === 'left' ? -1 : 1) : choice.value === 3 ? 0 : choice.value < 3 ? -1 : 1;
    if (!reducedMotion()) {
      el.style.transition = 'transform 320ms cubic-bezier(.2,.7,.3,1), opacity 320ms ease';
      el.style.transform =
        dir === 0 ? 'translate(0, -120%) scale(.9)' : `translate(${dir * 130}%, -4%) rotate(${dir * 18}deg)`;
      el.style.opacity = '0';
      stack.querySelector('.is-next')?.classList.add('is-promoting');
      await sleep(260);
    }

    state.index += 1;
    if (MILESTONES.includes(state.index)) showMilestone(m.test.milestones[MILESTONES.indexOf(state.index)]!);

    if (state.index >= state.deck.length) {
      await calculate();
      return;
    }
    update('right');
    busy = false;
  }

  function undo(): void {
    if (busy || state.index === 0) return;
    state.index -= 1;
    const card = state.deck[state.index]!;
    if (card.kind === 'likert') delete state.answers.likert[card.id];
    else delete state.answers.pairs[card.id];
    update('left');
  }

  function showMilestone(text: string): void {
    milestone.textContent = text;
    milestone.classList.remove('is-visible');
    void milestone.offsetWidth; // restart animation
    milestone.classList.add('is-visible');
  }

  async function calculate(): Promise<void> {
    bar.style.width = '100%';
    view.innerHTML = `
      <section class="calculating" aria-live="polite">
        <div class="calc-blobs" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
        <p class="calc-text">${esc(m.test.calculating[0])}</p>
      </section>`;
    const text = view.querySelector<HTMLElement>('.calc-text')!;
    finishTest();
    const steps = reducedMotion() ? 1 : m.test.calculating.length;
    for (let i = 0; i < steps; i++) {
      text.textContent = m.test.calculating[i]!;
      text.classList.remove('fade');
      void text.offsetWidth;
      text.classList.add('fade');
      await sleep(reducedMotion() ? 200 : 750);
    }
    go('#/result');
  }

  // ---------------------------------------------------------------- gestures

  function bindCard(el: HTMLElement, card: Card): void {
    const stamp = el.querySelector<HTMLElement>('.stamp');
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dy = 0;
    let dragging = false;
    let moved = false;
    let pointerId: number | null = null;

    const pending = (): Choice | null => {
      const w = el.offsetWidth || 1;
      const rx = dx / w;
      if (card.kind === 'pair') {
        if (rx > COMMIT) return { kind: 'pair', side: 'right' };
        if (rx < -COMMIT) return { kind: 'pair', side: 'left' };
        return null;
      }
      if (dy < -90 && Math.abs(rx) < COMMIT) return { kind: 'likert', value: 3 };
      if (rx > STRONG) return { kind: 'likert', value: 5 };
      if (rx > COMMIT) return { kind: 'likert', value: 4 };
      if (rx < -STRONG) return { kind: 'likert', value: 1 };
      if (rx < -COMMIT) return { kind: 'likert', value: 2 };
      return null;
    };

    const preview = (choice: Choice | null) => {
      if (card.kind === 'likert') {
        answers.querySelectorAll('.scale-btn').forEach((b) => b.classList.remove('is-preview'));
        if (stamp) {
          stamp.className = 'stamp';
          if (choice?.kind === 'likert') {
            stamp.textContent = m.test.scale[choice.value - 1]!;
            stamp.classList.add('is-visible', `v${choice.value}`);
            answers.querySelector(`[data-value="${choice.value}"]`)?.classList.add('is-preview');
          }
        }
      } else {
        el.querySelectorAll('.pair-opt').forEach((b) => b.classList.remove('is-preview'));
        if (choice?.kind === 'pair') el.querySelector(`[data-side="${choice.side}"]`)?.classList.add('is-preview');
      }
    };

    el.addEventListener('pointerdown', (e) => {
      if (busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
      dragging = true;
      moved = false;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dx = dy = 0;
      el.style.transition = 'none';
    });

    el.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dx = e.clientX - startX;
      dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 8) {
        moved = true;
        el.setPointerCapture(e.pointerId);
        el.classList.add('is-dragging');
      }
      if (!moved) return;
      el.style.transform = `translate(${dx}px, ${dy * 0.35}px) rotate(${dx / 18}deg)`;
      el.style.setProperty('--drag', String(Math.max(-1, Math.min(1, dx / (el.offsetWidth * STRONG)))));
      preview(pending());
    });

    const end = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      el.classList.remove('is-dragging');
      if (!moved) return; // a tap – let the click handlers decide
      const choice = pending();
      preview(null);
      if (choice) {
        void commit(card, choice, el);
      } else {
        el.style.transition = 'transform 300ms cubic-bezier(.3,1.4,.5,1)';
        el.style.transform = '';
        el.style.setProperty('--drag', '0');
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);

    // Taps on pair options.
    el.querySelectorAll<HTMLButtonElement>('.pair-opt').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (moved) return;
        void commit(card, { kind: 'pair', side: btn.dataset.side as 'left' | 'right' }, el);
      }),
    );
  }

  answers.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.scale-btn');
    const card = state.deck[state.index];
    const el = stack.querySelector<HTMLElement>('.is-current');
    if (!btn || !card || !el) return;
    void commit(card, { kind: 'likert', value: Number(btn.dataset.value) as LikertValue }, el);
  });

  function quit(): void {
    if (state.index === 0 || confirm(m.test.quitConfirm)) {
      state.deck = [];
      go('#/');
    }
  }

  view.querySelector('[data-act="quit"]')!.addEventListener('click', quit);
  undoBtn.addEventListener('click', undo);

  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const card = state.deck[state.index];
    const el = stack.querySelector<HTMLElement>('.is-current');
    if (!card || !el) return;
    let choice: Choice | null = null;
    if (e.key === 'Backspace') {
      e.preventDefault();
      undo();
      return;
    }
    if (e.key === 'Escape') return quit();
    if (card.kind === 'likert') {
      if (/^[1-5]$/.test(e.key)) choice = { kind: 'likert', value: Number(e.key) as LikertValue };
      else if (e.key === 'ArrowRight') choice = { kind: 'likert', value: e.shiftKey ? 5 : 4 };
      else if (e.key === 'ArrowLeft') choice = { kind: 'likert', value: e.shiftKey ? 1 : 2 };
      else if (e.key === 'ArrowUp') choice = { kind: 'likert', value: 3 };
    } else {
      if (e.key === 'ArrowLeft' || e.key === '1' || e.key.toLowerCase() === 'a') choice = { kind: 'pair', side: 'left' };
      else if (e.key === 'ArrowRight' || e.key === '2' || e.key.toLowerCase() === 'b') choice = { kind: 'pair', side: 'right' };
    }
    if (choice) {
      e.preventDefault();
      void commit(card, choice, el);
    }
  };
  document.addEventListener('keydown', onKey);

  const onBeforeUnload = (e: BeforeUnloadEvent) => {
    if (state.index > 0 && testInProgress()) e.preventDefault();
  };
  window.addEventListener('beforeunload', onBeforeUnload);

  update('right');

  return () => {
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('beforeunload', onBeforeUnload);
  };
}
