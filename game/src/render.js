// Rendering for MOONPETAL DUEL: DOM cards, SVG spirit art, hero panels.
// Cards are deliberately large: cost, element shape, attack and life must
// stay readable when the whole table is shrunk to a thumbnail.
import { ELEMENTS, cardById } from './cards.js';
import { finalGrade } from './state.js';

export function elementIconSvg(element, size) {
  const info = ELEMENTS[element];
  const s = size || 26;
  if (info.shape === 'disc') {
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40">' +
      '<g stroke="' + info.color + '" stroke-width="4" stroke-linecap="round">' +
      '<path d="M20 2v6M20 32v6M2 20h6M32 20h6M7 7l4 4M29 29l4 4M33 7l-4 4M11 29l-4 4"/></g>' +
      '<circle cx="20" cy="20" r="9" fill="' + info.color + '" stroke="#fff3d6" stroke-width="2"/></svg>';
  }
  if (info.shape === 'crescent') {
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40">' +
      '<path d="M27 3a16 16 0 1 0 10 24A13 13 0 0 1 27 3z" fill="' + info.color +
      '" stroke="#e6ddff" stroke-width="2"/></svg>';
  }
  if (info.shape === 'drop') {
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40">' +
      '<path d="M20 3C20 3 7 19 7 26a13 11 0 0 0 26 0C33 19 20 3 20 3z" fill="' + info.color +
      '" stroke="#d8f4ff" stroke-width="2"/><ellipse cx="15" cy="26" rx="4" ry="6" fill="#ffffff" opacity="0.55"/></svg>';
  }
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40">' +
    '<path d="M34 5C18 7 7 16 6 34c18-1 27-12 28-29z" fill="' + info.color +
    '" stroke="#e2ffd9" stroke-width="2"/><path d="M9 31C15 22 23 14 32 8" stroke="#14532d" ' +
    'stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
}

const ART_EARS = {
  sprite: '<circle cx="30" cy="24" r="7"/><circle cx="70" cy="24" r="7"/>',
  fox: '<path d="M28 34 L22 10 L44 24z"/><path d="M72 34 L78 10 L56 24z"/>',
  turtle: '<ellipse cx="50" cy="66" rx="34" ry="18"/>',
  moth: '<ellipse cx="20" cy="44" rx="17" ry="26"/><ellipse cx="80" cy="44" rx="17" ry="26"/>',
  owl: '<path d="M30 30 L26 12 L44 22z"/><path d="M70 30 L74 12 L56 22z"/>',
  whale: '<path d="M84 50 L98 34 L96 62z"/><circle cx="30" cy="18" r="4" fill="#fff"/>',
  frog: '<circle cx="32" cy="28" r="10"/><circle cx="68" cy="28" r="10"/>',
  serpent: '<path d="M18 78 Q50 58 82 78 L82 88 Q50 70 18 88z"/>',
  heron: '<path d="M50 26 L86 34 L52 40z"/>',
  bear: '<circle cx="28" cy="28" r="11"/><circle cx="72" cy="28" r="11"/>',
  deer: '<path d="M32 26 L24 6 M32 26 L40 8 M68 26 L76 6 M68 26 L60 8" stroke-width="6" fill="none"/>',
  gardener: '<path d="M22 34 Q50 8 78 34 L84 40 L16 40z"/>',
  bolt: '<path d="M54 6 L30 54 L48 54 L40 92 L74 42 L54 42z" fill="#ffe066"/>',
  veil: '<path d="M64 10a34 34 0 1 0 22 50A27 27 0 0 1 64 10z"/>',
  shower: '<g stroke="#bfeaff" stroke-width="6" stroke-linecap="round"><path d="M26 52v16M50 56v18M74 52v16"/></g>',
  surge: '<path d="M50 92 C50 60 34 52 24 30 M50 92 C52 58 70 50 78 26" stroke-width="8" fill="none"/>',
  starfall: '<path d="M50 6 L60 38 L94 40 L67 60 L76 92 L50 72 L24 92 L33 60 L6 40 L40 38z" fill="#ffe066"/>',
  seeds: '<g><ellipse cx="32" cy="62" rx="10" ry="15"/><ellipse cx="56" cy="44" rx="10" ry="15"/><ellipse cx="74" cy="68" rx="10" ry="15"/></g>',
};

export function creatureArtSvg(card) {
  const info = ELEMENTS[card.element];
  const extra = ART_EARS[card.art] || '';
  const isSpell = card.kind === 'spell';
  const body = isSpell ? '' :
    '<ellipse cx="50" cy="58" rx="30" ry="28" fill="' + info.color + '"/>' +
    '<ellipse cx="50" cy="68" rx="17" ry="15" fill="#fff8e7" opacity="0.85"/>' +
    '<circle cx="39" cy="52" r="5" fill="#1d1430"/><circle cx="61" cy="52" r="5" fill="#1d1430"/>' +
    '<circle cx="41" cy="50" r="1.8" fill="#fff"/><circle cx="63" cy="50" r="1.8" fill="#fff"/>' +
    '<path d="M43 63 Q50 68 57 63" stroke="#1d1430" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<circle cx="29" cy="61" r="5" fill="#ff9db0" opacity="0.8"/>' +
    '<circle cx="71" cy="61" r="5" fill="#ff9db0" opacity="0.8"/>';
  return '<svg viewBox="0 0 100 100" class="art-svg" aria-hidden="true">' +
    '<circle cx="50" cy="50" r="46" fill="' + info.deep + '" opacity="0.55"/>' +
    '<g fill="' + info.color + '" stroke="' + info.deep + '" stroke-width="2">' + extra + '</g>' +
    body + '</svg>';
}

export function petalPipsHtml(petals, cap) {
  let pips = '';
  for (let i = 0; i < cap; i++) {
    pips += '<span class="petal' + (i < petals ? ' lit' : '') + '"></span>';
  }
  return '<span class="petals" title="Petals">' + pips + '</span>' +
    '<span class="petal-count">' + petals + '/' + cap + '</span>';
}

export function heroPanelHtml(side, isRival) {
  const face = isRival
    ? '<svg viewBox="0 0 100 100"><circle cx="50" cy="54" r="34" fill="#cdbcf5"/>' +
      '<path d="M66 8a38 38 0 1 0 24 56A30 30 0 0 1 66 8z" fill="#9b7bff"/>' +
      '<circle cx="40" cy="52" r="5" fill="#241547"/><circle cx="62" cy="52" r="5" fill="#241547"/>' +
      '<path d="M42 68 Q51 63 60 68" stroke="#241547" stroke-width="4" fill="none" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 100 100"><circle cx="50" cy="56" r="33" fill="#ffd9a8"/>' +
      '<path d="M14 42 Q50 8 86 42 L92 50 L8 50z" fill="#57c84d"/>' +
      '<circle cx="40" cy="58" r="5" fill="#2b1a08"/><circle cx="61" cy="58" r="5" fill="#2b1a08"/>' +
      '<path d="M42 72 Q51 78 60 72" stroke="#2b1a08" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
  return '<div class="hero-face">' + face + '</div>' +
    '<div class="hero-meta"><div class="hero-name">' + side.name + '</div>' +
    '<div class="hero-stats"><span class="life-badge"><span class="heart"></span>' + side.life + '</span>' +
    petalPipsHtml(side.petals, Math.max(side.petalCap, 1)) +
    '<span class="deck-count">Deck ' + side.deck.length + '</span></div></div>';
}

export function handCardHtml(held, index, ui, affordable) {
  const card = cardById(held.cardId);
  const info = ELEMENTS[card.element];
  const selected = ui.selectedHand === index;
  const chained = ui.chainElement === card.element && ui.chainCount >= 1;
  const stats = card.kind === 'spirit'
    ? '<span class="stat atk">' + card.atk + '</span><span class="stat-kind">ATK</span>' +
      '<span class="stat hp">' + card.hp + '</span><span class="stat-kind">LIFE</span>'
    : '<span class="spell-amount">' + card.amount + '</span><span class="stat-kind">' +
      (card.id === 'rain-shower' ? 'HEAL' : card.id === 'seed-drift' ? 'DRAW' : 'POWER') + '</span>';
  return '<button type="button" class="card hand-card element-' + card.element +
    (selected ? ' selected' : '') + (affordable ? '' : ' unaffordable') +
    (chained ? ' chain-ready' : '') + '" data-hand="' + index + '" ' +
    'style="--el:' + info.color + ';--deep:' + info.deep + '">' +
    '<span class="cost-badge">' + card.cost + '</span>' +
    '<span class="element-badge">' + elementIconSvg(card.element, 30) + '</span>' +
    '<span class="key-badge">' + (index + 1) + '</span>' +
    '<span class="card-art">' + creatureArtSvg(card) + '</span>' +
    '<span class="card-name">' + card.name + '</span>' +
    '<span class="card-kind">' + info.label + ' ' + (card.kind === 'spirit' ? 'SPIRIT' : 'SPELL') +
    (chained ? ' - CHAIN +' + Math.min(2, ui.chainCount) : '') + '</span>' +
    '<span class="card-text">' + card.text + '</span>' +
    '<span class="card-stats">' + stats + '</span></button>';
}

export function boardSpiritHtml(spirit, sideKey, lane, ui) {
  if (!spirit) {
    const targetable = ui.awaitingLane && sideKey === 'player';
    return '<button type="button" class="lane-empty' + (targetable ? ' targetable' : '') +
      '" data-lane="' + lane + '" data-side="' + sideKey + '">' +
      '<span class="lane-leaf"></span><span>' + (targetable ? 'PLAY HERE' : 'empty lane') +
      '</span></button>';
  }
  const card = cardById(spirit.cardId);
  const info = ELEMENTS[spirit.element];
  const isAttacker = sideKey === 'player' && ui.selectedAttacker === lane;
  const isTarget = ui.targetMode && ((ui.targetMode === 'enemy' && sideKey === 'rival') ||
    (ui.targetMode === 'ally' && sideKey === 'player'));
  const hurt = spirit.hp < spirit.maxHp;
  return '<button type="button" class="card board-card element-' + spirit.element +
    (spirit.tired ? ' tired' : '') + (isAttacker ? ' selected' : '') +
    (isTarget ? ' targetable' : '') + (spirit.justPlayed ? ' just-played' : '') +
    '" data-lane="' + lane + '" data-side="' + sideKey + '" ' +
    'style="--el:' + info.color + ';--deep:' + info.deep + '">' +
    '<span class="element-badge small">' + elementIconSvg(spirit.element, 24) + '</span>' +
    (spirit.shield ? '<span class="shield-badge">SHIELD</span>' : '') +
    '<span class="card-art board-art">' + creatureArtSvg(card) + '</span>' +
    '<span class="card-name board-name">' + spirit.name + '</span>' +
    '<span class="card-stats board-stats"><span class="stat atk">' + spirit.atk + '</span>' +
    '<span class="stat-kind">ATK</span><span class="stat hp' + (hurt ? ' hurt' : '') + '">' +
    spirit.hp + '</span><span class="stat-kind">LIFE</span></span>' +
    (sideKey === 'player' && !spirit.tired && ui.phase === 'player'
      ? '<span class="ready-tag">READY</span>' : '') +
    (spirit.tired ? '<span class="ready-tag tired-tag">' + (spirit.justPlayed ? 'NEW' : 'STRUCK') + '</span>' : '') +
    '</button>';
}

export function rivalHandHtml(count) {
  let backs = '';
  for (let i = 0; i < count; i++) {
    backs += '<span class="card-back" style="transform:rotate(' + ((i - (count - 1) / 2) * 5) +
      'deg)"><span class="back-moon"></span><span class="back-petal"></span></span>';
  }
  return '<div class="rival-hand"><span class="rival-hand-label">Rival x' + count +
    '</span><div class="card-backs">' + backs + '</div></div>';
}

export function chainMeterHtml(state) {
  if (!state.chainElement || state.chainCount < 1) {
    return '<span class="chain-idle">Chain: play two cards of one element in a row for +1/+1, ' +
      'three for +2/+2 and a draw.</span>';
  }
  const info = ELEMENTS[state.chainElement];
  let links = '';
  for (let i = 0; i < Math.max(3, state.chainCount); i++) {
    links += '<span class="chain-link' + (i < state.chainCount ? ' lit' : '') + '">' +
      elementIconSvg(state.chainElement, 20) + '</span>';
  }
  return '<span class="chain-live" style="--el:' + info.color + '">CHAIN x' + state.chainCount +
    ' ' + info.label + ' ' + links + ' next ' + info.label + ' card +' +
    Math.min(2, state.chainCount) + '</span>';
}

export function renderTable(state, ui, els) {
  els.turnLabel.textContent = 'Turn ' + Math.max(1, state.turn);
  els.scoreLabel.textContent = 'Score ' + state.score;
  els.rivalHero.innerHTML = heroPanelHtml(state.rival, true);
  els.playerHero.innerHTML = heroPanelHtml(state.player, false);
  els.rivalHero.classList.toggle('targetable-hero', ui.targetMode === 'enemy' ||
    ui.selectedAttacker !== null);
  els.intentBanner.textContent = state.rivalIntent;
  els.rivalHand.innerHTML = rivalHandHtml(state.rival.hand.length);
  els.rivalBoard.innerHTML = state.rival.board.map(function (spirit, lane) {
    return boardSpiritHtml(spirit, 'rival', lane, ui);
  }).join('');
  els.playerBoard.innerHTML = state.player.board.map(function (spirit, lane) {
    return boardSpiritHtml(spirit, 'player', lane, ui);
  }).join('');
  els.chainMeter.innerHTML = chainMeterHtml(state);
  els.messageBar.textContent = ui.hint || state.message;
  els.hand.innerHTML = state.player.hand.map(function (held, index) {
    return handCardHtml(held, index, ui, state.player.petals >= cardById(held.cardId).cost);
  }).join('') || '<div class="hand-empty">No cards in hand - end the turn to draw.</div>';
  els.endTurnButton.disabled = state.phase !== 'player';
  els.endTurnButton.textContent = state.phase === 'rival' ? 'VESPER MOVES...' : 'END TURN (Space)';
}

export function renderEndScreen(state, els) {
  const grade = finalGrade(state);
  const won = state.phase === 'won';
  els.endTitle.textContent = won ? 'VICTORY - THE GARDEN BLOOMS' : 'DEFEAT - THE MOON CLOSES';
  els.endStars.innerHTML = won
    ? [1, 2, 3].map(function (n) {
        return '<span class="grade-star' + (n <= grade.stars ? ' lit' : '') + '"></span>';
      }).join('')
    : '<span class="end-moon"></span>';
  els.endGrade.textContent = won ? grade.label : 'Vesper keeps the moonlit garden... this time.';
  els.endStats.innerHTML =
    '<span>Final score <b>' + state.score + '</b></span>' +
    '<span>Damage dealt <b>' + state.damageDealt + '</b></span>' +
    '<span>Best chain <b>x' + Math.max(1, state.bestChain) + '</b></span>' +
    '<span>Turns <b>' + state.turn + '</b></span>' +
    '<span>Your life <b>' + Math.max(0, state.player.life) + '</b> - Vesper <b>' +
    Math.max(0, state.rival.life) + '</b></span>';
}

export function spawnFloater(stage, text, xPercent, yPercent, className) {
  const node = document.createElement('div');
  node.className = 'floater ' + (className || '');
  node.textContent = text;
  node.style.left = xPercent + '%';
  node.style.top = yPercent + '%';
  stage.appendChild(node);
  setTimeout(function () { node.remove(); }, 1400);
  return node;
}
