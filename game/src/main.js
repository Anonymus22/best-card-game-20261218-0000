// MOONPETAL DUEL orchestration: screens, selection flow, rival timer,
// floating damage numbers and the bridge between rules and rendering.
import { cardById } from './cards.js';
import {
  attackWithSpirit, castSpellCard, checkMatchEnd, createMatch,
  playSpiritCard, startMatch,
} from './state.js';
import { endPlayerTurn, endRivalTurn, rivalTakeOneAction } from './ai.js';
import { renderEndScreen, renderTable, spawnFloater } from './render.js';
import { bindKeyboardInput, bindMouseInput } from './input.js';
import {
  isSoundEnabled, playCardSound, playChainSound, playDefeatSound,
  playDeniedSound, playHealSound, playHitSound, playTurnSound,
  playVictorySound, setSoundEnabled,
} from './audio.js';
import { requestedShotName, stageShotScene } from './shots.js';

const els = {
  stage: document.getElementById('stage'),
  turnLabel: document.getElementById('turn-label'),
  scoreLabel: document.getElementById('score-label'),
  rivalHero: document.getElementById('rival-hero'),
  playerHero: document.getElementById('player-hero'),
  intentBanner: document.getElementById('intent-banner'),
  rivalHand: document.getElementById('rival-hand'),
  rivalBoard: document.getElementById('rival-board'),
  playerBoard: document.getElementById('player-board'),
  chainMeter: document.getElementById('chain-meter'),
  messageBar: document.getElementById('message-bar'),
  hand: document.getElementById('hand'),
  endTurnButton: document.getElementById('end-turn'),
  titleScreen: document.getElementById('title-screen'),
  startButton: document.getElementById('start-button'),
  endScreen: document.getElementById('end-screen'),
  endTitle: document.getElementById('end-title'),
  endStars: document.getElementById('end-stars'),
  endGrade: document.getElementById('end-grade'),
  endStats: document.getElementById('end-stats'),
  againButton: document.getElementById('again-button'),
  soundButton: document.getElementById('sound-button'),
};

let state = createMatch(20261218);
const ui = {
  selectedHand: null, selectedAttacker: null, targetMode: null,
  awaitingLane: false, hint: '', phase: 'title',
  chainElement: null, chainCount: 0,
};
let rivalTimer = null;

function syncUiFromState() {
  ui.phase = state.phase;
  ui.chainElement = state.chainElement;
  ui.chainCount = state.chainCount;
}

function clearSelection() {
  ui.selectedHand = null;
  ui.selectedAttacker = null;
  ui.targetMode = null;
  ui.awaitingLane = false;
  ui.hint = '';
}

function refresh() {
  syncUiFromState();
  renderTable(state, ui, els);
  els.titleScreen.classList.toggle('hidden', state.phase !== 'title');
  const ended = state.phase === 'won' || state.phase === 'lost';
  els.endScreen.classList.toggle('hidden', !ended);
  if (ended) renderEndScreen(state, els);
}

function deny(reason) {
  ui.hint = reason;
  playDeniedSound();
  refresh();
  setTimeout(function () { if (ui.hint === reason) { ui.hint = ''; refresh(); } }, 2200);
}

function celebrateIfEnded() {
  checkMatchEnd(state);
  if (state.phase === 'won') playVictorySound();
  if (state.phase === 'lost') playDefeatSound();
}

function afterPlayerAction(floaterText, x, y, className) {
  if (floaterText) spawnFloater(els.stage, floaterText, x, y, className);
  clearSelection();
  celebrateIfEnded();
  refresh();
}

function selectedCard() {
  if (ui.selectedHand === null) return null;
  const held = state.player.hand[ui.selectedHand];
  return held ? cardById(held.cardId) : null;
}

function onHandCard(index) {
  if (state.phase !== 'player') return;
  const held = state.player.hand[index];
  if (!held) { deny('No card in slot ' + (index + 1) + '.'); return; }
  const card = cardById(held.cardId);
  if (state.player.petals < card.cost) {
    deny(card.name + ' needs ' + card.cost + ' petals - you have ' +
      state.player.petals + '. End the turn to refill.');
    return;
  }
  if (ui.selectedHand === index) { confirmSelection(); return; }
  ui.selectedHand = index;
  ui.selectedAttacker = null;
  if (card.kind === 'spirit') {
    ui.awaitingLane = true;
    ui.targetMode = null;
    ui.hint = card.name + ' selected - click a glowing lane (or press Enter).';
  } else if (card.target === 'enemy') {
    ui.awaitingLane = false;
    ui.targetMode = 'enemy';
    ui.hint = card.name + ' selected - click a rival spirit or Vesper herself.';
  } else if (card.target === 'ally') {
    ui.awaitingLane = false;
    ui.targetMode = 'ally';
    ui.hint = card.name + ' selected - click one of your spirits.';
  } else {
    ui.awaitingLane = false;
    ui.targetMode = null;
    ui.hint = card.name + ' selected - press Enter or click it again to cast.';
  }
  refresh();
}

function confirmSelection() {
  if (state.phase === 'title') { onStart(); return; }
  if (state.phase === 'won' || state.phase === 'lost') { onRestart(); return; }
  if (state.phase !== 'player') return;
  const card = selectedCard();
  if (!card) { deny('Select a card first (click it or press 1-7).'); return; }
  if (card.kind === 'spirit') {
    const result = playSpiritCard(state, state.player, ui.selectedHand, null);
    if (!result.ok) { deny(result.reason); return; }
    playCardSound(card.element);
    if (result.bonus) playChainSound(state.chainCount);
    afterPlayerAction(card.name + ' blooms!', 50, 58, 'good');
    return;
  }
  if (card.target === 'none') {
    const result = castSpellCard(state, state.player, ui.selectedHand, null);
    if (!result.ok) { deny(result.reason); return; }
    if (card.id === 'rain-shower') playHealSound(); else playCardSound(card.element);
    afterPlayerAction(card.name + '!', 50, 70, 'good');
    return;
  }
  deny(card.name + ' needs a target - click a glowing card or hero.');
}

function castSelectedAt(target) {
  const card = selectedCard();
  if (!card) return false;
  const result = castSpellCard(state, state.player, ui.selectedHand, target);
  if (!result.ok) { deny(result.reason); return true; }
  playCardSound(card.element);
  if (card.target === 'enemy') playHitSound(result.amount >= 5);
  const y = target.side === 'rival' ? 30 : 58;
  afterPlayerAction('-' + result.amount, 50, y, target.side === 'rival' ? 'damage' : 'good');
  return true;
}

function onBoardLane(sideKey, lane) {
  if (state.phase !== 'player') return;
  const card = selectedCard();
  if (card && card.kind === 'spirit' && sideKey === 'player') {
    const result = playSpiritCard(state, state.player, ui.selectedHand, lane);
    if (!result.ok) { deny(result.reason); return; }
    playCardSound(card.element);
    if (result.bonus) playChainSound(state.chainCount);
    afterPlayerAction(card.name + ' blooms!', 30 + lane * 14, 56, 'good');
    return;
  }
  if (card && card.kind === 'spell') {
    if ((card.target === 'enemy' && sideKey === 'rival') ||
        (card.target === 'ally' && sideKey === 'player')) {
      castSelectedAt({ side: sideKey, lane: lane });
      return;
    }
    deny(card.name + ' cannot target that side.');
    return;
  }
  if (sideKey === 'player') {
    const spirit = state.player.board[lane];
    if (!spirit) { deny('That lane is empty - play a spirit card into it.'); return; }
    if (spirit.tired) { deny(spirit.justPlayed ? spirit.name + ' just bloomed - it strikes next turn.' : spirit.name + ' already struck this turn.'); return; }
    ui.selectedAttacker = lane;
    ui.selectedHand = null;
    ui.targetMode = 'enemy';
    ui.hint = spirit.name + ' (' + spirit.atk + ' ATK) - click a rival spirit, ' +
      'Vesper, or press A to strike her hero.';
    refresh();
    return;
  }
  if (ui.selectedAttacker !== null && sideKey === 'rival') {
    strikeWithSelected({ side: 'rival', lane: lane });
  }
}

function strikeWithSelected(target) {
  const attacker = state.player.board[ui.selectedAttacker];
  const result = attackWithSpirit(state, state.player, ui.selectedAttacker, target);
  if (!result.ok) { deny(result.reason); return; }
  playHitSound(result.damage >= 5);
  const label = '-' + result.damage + (result.wheelBonus ? ' wheel!' : '');
  afterPlayerAction(label, target.hero ? 24 : 50, target.hero ? 14 : 30, 'damage');
  if (attacker) ui.hint = '';
}

function onRivalHero() {
  if (state.phase !== 'player') return;
  const card = selectedCard();
  if (card && card.kind === 'spell' && card.target === 'enemy') {
    castSelectedAt({ side: 'rival', hero: true });
    return;
  }
  if (ui.selectedAttacker !== null) {
    strikeWithSelected({ side: 'rival', hero: true });
    return;
  }
  deny('Select a ready spirit first, then click Vesper to strike her.');
}

function onPlayerHero() {
  if (state.phase !== 'player') return;
  deny('Your hero is safe from your own cards. Heal with Rain Shower.');
}

function runRivalStep() {
  if (state.phase !== 'rival') return;
  const action = rivalTakeOneAction(state);
  if (action) {
    if (action.kind === 'attack') {
      playHitSound(false);
      spawnFloater(els.stage, 'Vesper strikes!', 50, 66, 'damage');
    } else {
      playCardSound('moon');
      spawnFloater(els.stage, action.text, 50, 30, 'rival-note');
    }
    celebrateIfEnded();
    refresh();
    if (state.phase === 'rival') {
      rivalTimer = setTimeout(runRivalStep, 750);
    }
    return;
  }
  endRivalTurn(state);
  clearSelection();
  playTurnSound();
  celebrateIfEnded();
  refresh();
}

function onEndTurn() {
  if (state.phase !== 'player') return;
  clearSelection();
  endPlayerTurn(state);
  playTurnSound();
  refresh();
  rivalTimer = setTimeout(runRivalStep, 700);
}

function onStart() {
  if (state.phase !== 'title') return;
  startMatch(state);
  clearSelection();
  playTurnSound();
  refresh();
}

function onRestart() {
  if (rivalTimer) clearTimeout(rivalTimer);
  const seed = 20261218 + Math.floor(Math.random() * 100000);
  state = createMatch(seed);
  startMatch(state);
  clearSelection();
  playTurnSound();
  refresh();
}

function onAttackHero() {
  if (state.phase !== 'player') return;
  if (ui.selectedAttacker === null) {
    // Pick the first ready spirit so the keyboard path stays one key deep.
    const lane = state.player.board.findIndex(function (s) { return s && !s.tired; });
    if (lane < 0) { deny('No ready spirit can strike. Play a spirit card first.'); return; }
    ui.selectedAttacker = lane;
  }
  strikeWithSelected({ side: 'rival', hero: true });
}

function onToggleSound() {
  const enabled = setSoundEnabled(!isSoundEnabled());
  els.soundButton.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
  if (enabled) playTurnSound();
}

const handlers = {
  onHandCard: onHandCard,
  onBoardLane: onBoardLane,
  onRivalHero: onRivalHero,
  onPlayerHero: onPlayerHero,
  onEndTurn: onEndTurn,
  onStart: onStart,
  onRestart: onRestart,
  onConfirm: confirmSelection,
  onCancel: function () { clearSelection(); refresh(); },
  onAttackHero: onAttackHero,
  onToggleSound: onToggleSound,
};
bindMouseInput(els, handlers);
bindKeyboardInput(handlers);

function fitStageToWindow() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  els.stage.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
}
window.addEventListener('resize', fitStageToWindow);
fitStageToWindow();

const shotName = requestedShotName();
if (shotName) {
  const staged = stageShotScene(shotName);
  state = staged.state;
  if (shotName === 'cover') {
    ui.selectedHand = 1; // Petal Bolt raised, targets glowing: a decision mid-frame
    ui.targetMode = 'enemy';
    ui.hint = 'Petal Bolt selected - click a rival spirit or Vesper herself.';
  }
}
refresh();

// Small handle for automated playtests: the real state and real handlers.
window.__moonpetal = {
  getState: function () { return state; },
  handlers: handlers,
  refresh: refresh,
};
