export const suits = ['♠','♥','♣','♦'];
export const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

export function freshDeck() {
  const cards = suits.flatMap(suit => ranks.map(rank => ({rank, suit})));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function score(cards) {
  let total = 0;
  let aces = 0;
  for (const {rank} of cards) {
    if (rank === 'A') aces++;
    total += rank === 'A' ? 1 : Number(rank) || 10;
  }
  return total + (aces && total <= 11 ? 10 : 0);
}

export function resolve(player, dealer, naturalEligible = true) {
  const p = score(player);
  const d = score(dealer);
  const playerNatural = naturalEligible && p === 21 && player.length === 2;
  const dealerNatural = d === 21 && dealer.length === 2;
  if (playerNatural && dealerNatural) return {outcome:'push', message:'Both have blackjack. Push.'};
  if (dealerNatural) return {outcome:'loss', message:'Dealer blackjack.'};
  if (playerNatural) return {outcome:'blackjack', message:'Blackjack!'};
  if (p > 21) return {outcome:'loss', message:'You busted.'};
  if (d > 21) return {outcome:'win', message:'Dealer busts. You win.'};
  if (p === d) return {outcome:'push', message:'Push. Stake returned.'};
  return p > d ? {outcome:'win', message:'You win.'} : {outcome:'loss', message:'Dealer wins.'};
}
