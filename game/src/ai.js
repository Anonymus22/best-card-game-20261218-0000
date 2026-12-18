// Vesper, the Moon Keeper: a readable rival whose plan is telegraphed.
// She plays her priciest affordable card, answers big threats with spells,
// then sends every spirit at the weakest useful target.
import { cardById } from './cards.js';
import {
  attackWithSpirit, beginSideTurn, castSpellCard, checkMatchEnd,
  freeLane, noteEvent, playSpiritCard, refreshRivalIntent, resetChain,
} from './state.js';

function strongestPlayerSpirit(state) {
  let bestLane = -1;
  let bestPower = -1;
  state.player.board.forEach(function (spirit, lane) {
    if (spirit && spirit.atk + spirit.hp > bestPower) {
      bestPower = spirit.atk + spirit.hp;
      bestLane = lane;
    }
  });
  return bestLane;
}

function rivalSpellTarget(state, card) {
  if (card.id === 'petal-bolt' || card.id === 'starfall') {
    if (state.player.life <= card.amount) return { side: 'player', hero: true };
    const lane = strongestPlayerSpirit(state);
    if (lane >= 0 && state.player.board[lane].atk >= 3) return { side: 'player', lane: lane };
    return null; // hold the spell rather than waste it
  }
  if (card.id === 'moon-veil' || card.id === 'vine-surge') {
    let bestLane = -1;
    let bestAtk = -1;
    state.rival.board.forEach(function (spirit, lane) {
      if (spirit && spirit.atk > bestAtk) { bestAtk = spirit.atk; bestLane = lane; }
    });
    return bestLane >= 0 ? { side: 'rival', lane: bestLane } : null;
  }
  return { side: 'rival', hero: true };
}

// Plays one rival action; returns a short description, or null when done.
// main.js calls this on a timer so each step is visible and animated.
export function rivalTakeOneAction(state) {
  const rival = state.rival;
  if (state.phase !== 'rival') return null;

  const playable = rival.hand
    .map(function (held, index) { return { index: index, card: cardById(held.cardId) }; })
    .filter(function (entry) { return entry.card.cost <= rival.petals; })
    .sort(function (a, b) { return b.card.cost - a.card.cost; });

  for (const entry of playable) {
    if (entry.card.kind === 'spirit' && freeLane(rival) >= 0) {
      const result = playSpiritCard(state, rival, entry.index, freeLane(rival));
      if (result.ok) return { kind: 'summon', lane: result.lane, text: state.message };
    }
    if (entry.card.kind === 'spell') {
      const target = rivalSpellTarget(state, entry.card);
      if (target) {
        const result = castSpellCard(state, rival, entry.index, target);
        if (result.ok) return { kind: 'spell', text: state.message };
      }
    }
  }

  for (let lane = 0; lane < rival.board.length; lane++) {
    const spirit = rival.board[lane];
    if (!spirit || spirit.tired) continue;
    if (state.player.board[lane]) {
      // Blocked lane: Vesper must chew through the spirit facing her.
      attackWithSpirit(state, rival, lane, { side: 'player', lane: lane });
      return { kind: 'attack', lane: lane, text: state.message };
    }
    attackWithSpirit(state, rival, lane, { side: 'player', hero: true });
    return { kind: 'attack', lane: lane, text: state.message };
  }
  return null;
}

export function endPlayerTurn(state) {
  resetChain(state);
  for (const spirit of state.player.board) if (spirit) spirit.justPlayed = false;
  state.phase = 'rival';
  beginSideTurn(state, state.rival);
  noteEvent(state, 'Vesper takes her turn under the moon.');
}

export function endRivalTurn(state) {
  checkMatchEnd(state);
  if (state.phase === 'won' || state.phase === 'lost') return;
  state.turn++;
  state.phase = 'player';
  beginSideTurn(state, state.player);
  resetChain(state);
  refreshRivalIntent(state);
  noteEvent(state, 'Turn ' + state.turn + '. Petals refilled - chain an element!');
}
