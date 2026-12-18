// Input for MOONPETAL DUEL: mouse clicks on cards, lanes and heroes,
// plus a full keyboard path (1-5 select, Enter play, Space end, R restart).

export function bindMouseInput(els, handlers) {
  els.hand.addEventListener('click', function (event) {
    const card = event.target.closest('[data-hand]');
    if (card) handlers.onHandCard(Number(card.getAttribute('data-hand')));
  });
  function boardClick(event) {
    const lane = event.target.closest('[data-lane]');
    if (lane) {
      handlers.onBoardLane(lane.getAttribute('data-side'),
        Number(lane.getAttribute('data-lane')));
    }
  }
  els.playerBoard.addEventListener('click', boardClick);
  els.rivalBoard.addEventListener('click', boardClick);
  els.rivalHero.addEventListener('click', function () { handlers.onRivalHero(); });
  els.playerHero.addEventListener('click', function () { handlers.onPlayerHero(); });
  els.endTurnButton.addEventListener('click', function () { handlers.onEndTurn(); });
  els.startButton.addEventListener('click', function () { handlers.onStart(); });
  els.againButton.addEventListener('click', function () { handlers.onRestart(); });
  els.soundButton.addEventListener('click', function () { handlers.onToggleSound(); });
}

export function bindKeyboardInput(handlers) {
  window.addEventListener('keydown', function (event) {
    if (event.repeat) return;
    const key = event.key;
    if (key >= '1' && key <= '7') {
      handlers.onHandCard(Number(key) - 1);
      event.preventDefault();
    } else if (key === 'Enter') {
      handlers.onConfirm();
      event.preventDefault();
    } else if (key === ' ' || key === 'Spacebar') {
      handlers.onEndTurn();
      event.preventDefault();
    } else if (key === 'r' || key === 'R') {
      handlers.onRestart();
    } else if (key === 'Escape') {
      handlers.onCancel();
    } else if (key === 'a' || key === 'A') {
      handlers.onAttackHero();
    }
  });
}

export function describeControls() {
  return 'Click a card, then a lane or target. Keys 1-7 select, Enter plays, ' +
    'A strikes the rival hero with a chosen spirit, Space ends the turn, R restarts.';
}
