// Deterministic staged scenes for screenshots (?shot=cover|title|win|loss).
// Each scene sets an exact table through the normal state shape, so the
// screenshots are real renders of the game's own code, never composites.
import { cardById } from './cards.js';
import { createMatch, noteEvent, startMatch } from './state.js';

let stagedUid = 9000;

function stagedSpirit(cardId, atkBonus, hpNow, tired) {
  const card = cardById(cardId);
  return {
    uid: stagedUid++, cardId: card.id, element: card.element, name: card.name,
    atk: card.atk + (atkBonus || 0), hp: hpNow || card.hp, maxHp: card.hp + (atkBonus || 0),
    shield: 0, tired: !!tired, justPlayed: false,
  };
}

function stagedHand(cardIds) {
  return cardIds.map(function (cardId) { return { uid: stagedUid++, cardId: cardId }; });
}

function stageMidDuel(state) {
  startMatch(state);
  state.turn = 5;
  state.phase = 'player';
  state.score = 640;
  state.damageDealt = 9;
  state.bestChain = 3;
  state.player.life = 15;
  state.rival.life = 11;
  state.player.petalCap = 6;
  state.player.petals = 4;
  state.rival.petalCap = 6;
  state.rival.petals = 2;
  state.player.board = [
    stagedSpirit('dawn-fox', 1, 4, false),
    stagedSpirit('sprout-bear', 0, 3, true),
    stagedSpirit('moon-moth', 0, 2, false),
    null,
  ];
  state.rival.board = [
    stagedSpirit('night-owl', 0, 4, false),
    stagedSpirit('brook-serpent', 0, 3, false),
    stagedSpirit('rain-frog', 0, 3, false),
    null,
  ];
  state.player.hand = stagedHand(
    ['sun-sprite', 'petal-bolt', 'vine-deer', 'rain-shower', 'starfall']);
  state.rival.hand = stagedHand(['moon-veil', 'mist-heron', 'seed-drift', 'ember-turtle']);
  state.chainElement = 'sun';
  state.chainCount = 2;
  state.rivalIntent = 'Intent: 3 rival spirits will strike your hero - block or finish Vesper!';
  noteEvent(state, 'Chain x2 SUN: your next sun card is +2. Dawn Fox is ready to strike.');
}

export function stageShotScene(name) {
  stagedUid = 9000;
  const state = createMatch(20261218);
  if (name === 'title') {
    stageMidDuel(state);
    state.phase = 'title';
    return { state: state, screen: 'title' };
  }
  if (name === 'win') {
    stageMidDuel(state);
    state.phase = 'won';
    state.rival.life = 0;
    state.player.life = 15;
    state.score = 1240;
    state.damageDealt = 20;
    state.turn = 7;
    noteEvent(state, 'Vesper bows. The garden is yours.');
    return { state: state, screen: 'won' };
  }
  if (name === 'loss') {
    stageMidDuel(state);
    state.phase = 'lost';
    state.player.life = 0;
    state.rival.life = 9;
    state.score = 430;
    state.damageDealt = 11;
    state.turn = 9;
    noteEvent(state, 'The moon closes over the garden.');
    return { state: state, screen: 'lost' };
  }
  stageMidDuel(state);
  return { state: state, screen: 'table' };
}

export function requestedShotName() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return ['cover', 'title', 'win', 'loss'].indexOf(shot) >= 0 ? shot : null;
}
