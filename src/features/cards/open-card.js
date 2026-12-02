// "Open card" for the other screens (Path sheets, Home). It only changes the address, so the router shows the
// Cards tab and the Cards screen opens the card from the link (#/cards/21 = a card, #/cards/T4 = a pattern).
// It never writes anything: no solve, no streak, no XP, no freeze, no setting.
import { hasCard } from '../../cards/cards.index.js';
import { cardHref } from './model.js';

// True when the deck has a card for this problem number. Screens show the button only then.
export function canOpenCard(problemId) {
  return hasCard(problemId);
}

// Goes to the card. Does nothing (and returns false) when there is no card for this problem.
export function openCardFor(problemId) {
  if (!hasCard(problemId)) return false;
  location.hash = cardHref(problemId);
  return true;
}
