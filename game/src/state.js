// Game state and rules for MOONPETAL DUEL.
// Pure logic: no DOM here, so the same rules drive play, the rival and tests.
import { buildDeckRecipe, cardById, elementBeats } from './cards.js';

export const HERO_LIFE = 20;
export const LANE_COUNT = 4;
export const HAND_LIMIT = 7;

let nextInstanceId = 1;

export function makeSeededRandom(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function shuffledDeck(random) {
  const deck = buildDeckRecipe().slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const swap = deck[i]; deck[i] = deck[j]; deck[j] = swap;
  }
  return deck;
}

function makeSide(name) {
  return {
    name: name, life: HERO_LIFE, petals: 0, petalCap: 0,
    hand: [], deck: [], board: [null, null, null, null],
  };
}

export function createMatch(seed) {
  nextInstanceId = 1;
  const random = makeSeededRandom(seed || 20261218);
  const state = {
    random: random,
    phase: 'title', // title | player | rival | won | lost
    turn: 0,
    player: makeSide('You, the Gardener'),
    rival: makeSide('Vesper, Moon Keeper'),
    chainElement: null, chainCount: 0, bestChain: 0,
    score: 0, damageDealt: 0, cardsPlayed: 0,
    message: 'Welcome to the moonlit garden.',
    rivalIntent: 'Vesper is watching your petals.',
    log: [],
  };
  state.player.deck = shuffledDeck(random);
  state.rival.deck = shuffledDeck(random);
  return state;
}

export function drawCards(state, side, count) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (side.hand.length >= HAND_LIMIT) break;
    if (side.deck.length === 0) {
      side.deck = shuffledDeck(state.random);
      noteEvent(state, side.name + ' reshuffles the fallen petals.');
    }
    side.hand.push({ uid: nextInstanceId++, cardId: side.deck.pop() });
    drawn++;
  }
  return drawn;
}

export function noteEvent(state, text) {
  state.message = text;
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

export function startMatch(state) {
  state.phase = 'player';
  state.turn = 1;
  state.player.petalCap = 3;
  state.player.petals = 3;
  // Vesper's cap grows to 3 when her first turn begins, matching the player.
  state.rival.petalCap = 2;
  state.rival.petals = 2;
  drawCards(state, state.player, 5);
  drawCards(state, state.rival, 5);
  noteEvent(state, 'Your turn. Play spirits, chain one element, then strike.');
  refreshRivalIntent(state);
}

export function beginSideTurn(state, side) {
  side.petalCap = Math.min(8, side.petalCap + 1);
  side.petals = side.petalCap;
  for (const spirit of side.board) if (spirit) { spirit.tired = false; spirit.justPlayed = false; }
  drawCards(state, side, 1);
}

export function freeLane(side) {
  for (let i = 0; i < LANE_COUNT; i++) if (!side.board[i]) return i;
  return -1;
}

export function chainBonusFor(state, card) {
  // Playing the same element twice in a row this turn empowers the card:
  // the second link is +1, the third and beyond +2 and draws a card.
  if (state.chainElement !== card.element) return 0;
  return Math.min(2, state.chainCount);
}

export function canAfford(side, card) {
  return side.petals >= card.cost;
}

export function playSpiritCard(state, side, handIndex, lane) {
  const held = side.hand[handIndex];
  if (!held) return { ok: false, reason: 'No card there.' };
  const card = cardById(held.cardId);
  if (card.kind !== 'spirit') return { ok: false, reason: 'That is a spell, not a spirit.' };
  if (!canAfford(side, card)) return { ok: false, reason: 'Not enough petals: needs ' + card.cost + '.' };
  const targetLane = (lane === undefined || lane === null || side.board[lane]) ? freeLane(side) : lane;
  if (targetLane < 0) return { ok: false, reason: 'All four lanes are full.' };
  const bonus = side === state.player ? chainBonusFor(state, card) : 0;
  side.petals -= card.cost;
  side.hand.splice(handIndex, 1);
  const spirit = {
    uid: held.uid, cardId: card.id, element: card.element, name: card.name,
    atk: card.atk + bonus, hp: card.hp + bonus, maxHp: card.hp + bonus,
    shield: 0, tired: true, justPlayed: true,
  };
  side.board[targetLane] = spirit;
  registerChainPlay(state, side, card);
  noteEvent(state, side.name + ' plays ' + card.name +
    (bonus ? ' (chain +' + bonus + '/+' + bonus + ')' : '') + '.');
  return { ok: true, spirit: spirit, lane: targetLane, bonus: bonus };
}

export function registerChainPlay(state, side, card) {
  if (side !== state.player) return;
  state.cardsPlayed++;
  if (state.chainElement === card.element) {
    state.chainCount++;
    state.score += 15 * state.chainCount;
    if (state.chainCount >= 3) drawCards(state, state.player, 1);
  } else {
    state.chainElement = card.element;
    state.chainCount = 1;
  }
  if (state.chainCount > state.bestChain) state.bestChain = state.chainCount;
}

export function resetChain(state) {
  state.chainElement = null;
  state.chainCount = 0;
}

// target: { side: 'player'|'rival', lane: number } or { side, hero: true }
export function castSpellCard(state, side, handIndex, target) {
  const held = side.hand[handIndex];
  if (!held) return { ok: false, reason: 'No card there.' };
  const card = cardById(held.cardId);
  if (card.kind !== 'spell') return { ok: false, reason: 'That spirit wants a lane, not a target.' };
  if (!canAfford(side, card)) return { ok: false, reason: 'Not enough petals: needs ' + card.cost + '.' };
  const bonus = side === state.player ? chainBonusFor(state, card) : 0;
  const amount = card.amount + bonus;
  const foe = side === state.player ? state.rival : state.player;

  if (card.id === 'petal-bolt' || card.id === 'starfall') {
    if (!target) return { ok: false, reason: 'Choose a target for ' + card.name + '.' };
    spendSpell(state, side, handIndex, card);
    if (target.hero) hurtHero(state, foe, amount, card.name);
    else hurtSpirit(state, foe, target.lane, amount, card.name);
    return { ok: true, amount: amount };
  }
  if (card.id === 'moon-veil') {
    if (!target || target.hero || !side.board[target.lane]) {
      return { ok: false, reason: 'Choose one of your spirits to veil.' };
    }
    spendSpell(state, side, handIndex, card);
    const spirit = side.board[target.lane];
    spirit.hp += amount; spirit.maxHp += amount; spirit.shield += 1;
    noteEvent(state, spirit.name + ' gains +' + amount + ' life and a moon shield.');
    return { ok: true, amount: amount };
  }
  if (card.id === 'vine-surge') {
    if (!target || target.hero || !side.board[target.lane]) {
      return { ok: false, reason: 'Choose one of your spirits to surge.' };
    }
    spendSpell(state, side, handIndex, card);
    const spirit = side.board[target.lane];
    spirit.atk += amount; spirit.hp += amount; spirit.maxHp += amount;
    noteEvent(state, spirit.name + ' surges to ' + spirit.atk + '/' + spirit.hp + '.');
    return { ok: true, amount: amount };
  }
  if (card.id === 'rain-shower') {
    spendSpell(state, side, handIndex, card);
    side.life = Math.min(HERO_LIFE + 4, side.life + amount);
    drawCards(state, side, 1);
    noteEvent(state, side.name + ' heals ' + amount + ' and draws a card.');
    return { ok: true, amount: amount };
  }
  if (card.id === 'seed-drift') {
    spendSpell(state, side, handIndex, card);
    drawCards(state, side, amount);
    noteEvent(state, side.name + ' draws ' + amount + ' cards on the seed wind.');
    return { ok: true, amount: amount };
  }
  return { ok: false, reason: 'Unknown spell.' };
}

function spendSpell(state, side, handIndex, card) {
  side.petals -= card.cost;
  side.hand.splice(handIndex, 1);
  registerChainPlay(state, side, card);
}

export function hurtHero(state, side, amount, sourceName) {
  side.life -= amount;
  if (side === state.rival) { state.damageDealt += amount; state.score += amount * 10; }
  noteEvent(state, sourceName + ' hits ' + side.name + ' for ' + amount + '.');
  checkMatchEnd(state);
}

export function hurtSpirit(state, side, lane, amount, sourceName) {
  const spirit = side.board[lane];
  if (!spirit) return;
  if (spirit.shield > 0) {
    spirit.shield--;
    noteEvent(state, spirit.name + ' moon shield swallows ' + sourceName + '.');
    return;
  }
  spirit.hp -= amount;
  noteEvent(state, sourceName + ' deals ' + amount + ' to ' + spirit.name + '.');
  if (spirit.hp <= 0) {
    side.board[lane] = null;
    noteEvent(state, spirit.name + ' returns to the soil.');
    if (side === state.rival) state.score += 40;
  }
}

// Attack with the spirit in attackerLane against a rival spirit or hero.
export function attackWithSpirit(state, side, attackerLane, target) {
  const foe = side === state.player ? state.rival : state.player;
  const attacker = side.board[attackerLane];
  if (!attacker) return { ok: false, reason: 'No spirit in that lane.' };
  if (attacker.tired) return { ok: false, reason: attacker.justPlayed ? attacker.name + ' just bloomed and must wait a turn.' : attacker.name + ' already struck this turn.' };
  if (!target) return { ok: false, reason: 'Choose what ' + attacker.name + ' strikes.' };
  // Lane blocking: a spirit must face the rival spirit in its own lane
  // before it can reach the hero, so placement is a real decision.
  const blocker = foe.board[attackerLane];
  if (blocker && (target.hero || target.lane !== attackerLane)) {
    return { ok: false, reason: blocker.name + ' blocks this lane - face it first.' };
  }
  if (!blocker && !target.hero) {
    return { ok: false, reason: 'This lane is open - strike the hero, or use a spell elsewhere.' };
  }
  attacker.tired = true;
  attacker.justPlayed = false;
  if (target.hero) {
    hurtHero(state, foe, attacker.atk, attacker.name);
    return { ok: true, damage: attacker.atk };
  }
  const defender = foe.board[target.lane];
  if (!defender) return { ok: false, reason: 'That lane is empty.' };
  const wheelBonus = elementBeats(attacker.element, defender.element) ? 1 : 0;
  const dealt = attacker.atk + wheelBonus;
  hurtSpirit(state, foe, target.lane, dealt, attacker.name + (wheelBonus ? ' (element wheel +1)' : ''));
  // The defender strikes back if it survived.
  if (foe.board[target.lane]) {
    hurtSpirit(state, side, attackerLane, defender.atk, defender.name + ' striking back');
  }
  return { ok: true, damage: dealt, wheelBonus: wheelBonus };
}

export function checkMatchEnd(state) {
  if (state.phase === 'won' || state.phase === 'lost') return state.phase;
  if (state.rival.life <= 0) {
    state.phase = 'won';
    state.score += 300 + Math.max(0, state.player.life) * 15;
    noteEvent(state, 'Vesper bows. The garden is yours.');
  } else if (state.player.life <= 0) {
    state.phase = 'lost';
    noteEvent(state, 'The moon closes over the garden.');
  }
  return state.phase;
}

export function finalGrade(state) {
  if (state.phase !== 'won') return { stars: 0, label: 'The garden sleeps' };
  let stars = 1;
  if (state.player.life >= 8) stars++;
  if (state.player.life >= 14 && state.turn <= 9) stars++;
  const labels = ['', 'A quiet bloom', 'A bright bloom', 'A legendary bloom'];
  return { stars: stars, label: labels[stars] };
}

export function refreshRivalIntent(state) {
  // Vesper telegraphs her plan so the player can counter it.
  const affordable = state.rival.hand
    .map(function (held) { return cardById(held.cardId); })
    .filter(function (card) { return card.cost <= state.rival.petalCap + 1; })
    .sort(function (a, b) { return b.cost - a.cost; });
  const readyAttackers = state.rival.board.filter(function (s) { return s; }).length;
  const rivalBoardAttack = state.rival.board.reduce(function (sum, spirit) {
    return sum + (spirit ? spirit.atk : 0);
  }, 0);
  if (rivalBoardAttack >= state.player.life && rivalBoardAttack > 0) {
    state.rivalIntent = 'Intent: LETHAL - Vesper can deal ' + rivalBoardAttack +
      ' to your ' + state.player.life + ' life. Heal or remove a spirit now!';
  } else if (affordable.length && affordable[0].kind === 'spell' && affordable[0].amount >= 5) {
    state.rivalIntent = 'Intent: Vesper gathers starlight - a heavy spell is coming.';
  } else if (readyAttackers >= 2) {
    state.rivalIntent = 'Intent: ' + readyAttackers + ' rival spirits will strike your hero.';
  } else if (affordable.length) {
    state.rivalIntent = 'Intent: Vesper will summon a ' + affordable[0].element +
      ' card costing ' + affordable[0].cost + ' petals.';
  } else {
    state.rivalIntent = 'Intent: Vesper saves petals and watches.';
  }
  return state.rivalIntent;
}
