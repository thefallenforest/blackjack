import {portrait, skyline} from './art.js';
import {freshDeck, score, resolve, suits} from './blackjack.mjs';

const stages = [
  ['The Backroom','Milo Spade','Vera Voss'],
  ['Neon Mile','Juno Rook','Silas Neon'],
  ['Velvet Club','Kit Copper','Mara Velvet'],
  ['Highline Hotel','Ash Finch','Otto Frost'],
  ['Gilded Vault','Remy Flint','Dante Gold'],
  ['The Last Table','Nyx Vale','The House']
];
const $ = id => document.getElementById(id);
const dialog = $('dialog');
const wager = 100;
const maxHealth = 100;
const handDamage = 25;
const mysteryCard = {kind:'mystery'};
const isMystery = card => card?.kind === mysteryCard.kind;
const cardName = card => isMystery(card) ? 'Mystery' : card.rank + card.suit;
const stageRewards = () => [...freshDeck().slice(0,2), mysteryCard];
const storageKey = 'midnight-shoe-run-v1';
const payouts = {loss:0, push:100, win:200, blackjack:250};
const money = cents => '$' + (cents / 100).toFixed(2);

function newRun() {
  return {
    stage:0, cash:800, playerHealth:maxHealth, dealerHealth:maxHealth, deck:[], player:[], dealer:[], inventory:[],
    phase:'ready', message:'', usedCard:false, offers:[], rewards:[], rewardClaimed:false
  };
}

function loadRun() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.stage >= 0 && saved.stage < stages.length && Array.isArray(saved.offers)) {
      if (typeof saved.playerHealth === 'number') return saved;
      const cleared = ['clear','won'].includes(saved.phase);
      return {
        ...saved,
        playerHealth:maxHealth,
        dealerHealth:cleared ? 0 : maxHealth - handDamage * Math.min(saved.wins ?? 0, 3),
        rewards:saved.phase === 'clear' ? stageRewards() : [],
        rewardClaimed:false
      };
    }
  } catch {}
  return newRun();
}

let run = loadRun();
let paintedStage;
let modal;

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(run)); } catch {}
}

function element(tag, className, label) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (label !== undefined) node.textContent = label;
  return node;
}

function button(label, handler, {primary=false,key,disabled=false} = {}) {
  const node = element('button', 'action' + (primary ? ' primary' : ''), label);
  node.type = 'button';
  node.disabled = disabled;
  if (key) node.append(element('kbd', null, key));
  node.addEventListener('click', handler);
  return node;
}

function cardFace(card) {
  if (isMystery(card)) {
    const face = element('div','card mystery');
    face.setAttribute('aria-label','Mystery card');
    face.append(element('span',null,'?'),element('small',null,'MYSTERY'));
    return face;
  }
  if (!card) {
    const back = element('div','card back','✦');
    back.setAttribute('aria-label','Face-down card');
    return back;
  }
  const face = element('div','card' + ('♥♦'.includes(card.suit) ? ' red' : ''));
  face.setAttribute('aria-label',card.rank + ' ' + ({'♠':'spades','♥':'hearts','♣':'clubs','♦':'diamonds'})[card.suit]);
  face.append(element('b',null,card.rank),element('span',null,card.suit),element('b',null,card.rank));
  return face;
}

function deal() {
  if (!['ready','result'].includes(run.phase) || run.cash < wager) return;
  run.cash -= wager;
  run.deck = freshDeck();
  run.player = [run.deck.pop()];
  run.dealer = [run.deck.pop()];
  run.player.push(run.deck.pop());
  run.dealer.push(run.deck.pop());
  run.usedCard = false;
  run.phase = 'playing';
  run.message = 'Hit or stand?';
  if (score(run.player) === 21 || score(run.dealer) === 21) settle();
  else render();
}

function settle() {
  const result = resolve(run.player, run.dealer, !run.usedCard);
  run.cash += payouts[result.outcome];
  run.message = result.message;
  if (result.outcome === 'loss') {
    run.playerHealth -= handDamage;
    run.message += ' You lose 25% health.';
  } else if (result.outcome !== 'push') {
    run.dealerHealth -= handDamage;
    run.message += ' Dealer loses 25% health.';
  }
  if (run.dealerHealth === 0) {
    run.phase = 'clear';
    run.cash += 200;
    run.rewards = stageRewards();
    run.rewardClaimed = false;
    const start = run.stage % suits.length;
    run.offers = ['5','A','K'].map((rank, i) => ({rank,suit:suits[(start+i)%suits.length],cost:[100,150,150][i],sold:false}));
    run.message += ' Stage cleared. +$2.00 bonus.';
  } else if (run.playerHealth === 0 || run.cash < wager) {
    run.phase = 'lost';
    run.message += run.playerHealth === 0 ? ' You’re out of health.' : ' You’re out of stakes.';
  } else {
    run.phase = 'result';
  }
  render();
}

function stand() {
  if (run.phase !== 'playing') return;
  while (score(run.dealer) < 17) run.dealer.push(run.deck.pop());
  settle();
}

function hit(index) {
  if (run.phase !== 'playing') return;
  if (index !== undefined) {
    const held = run.inventory[index];
    if (!held || (run.usedCard && !isMystery(held))) return;
    run.inventory.splice(index,1);
    if (isMystery(held)) {
      const revealed = freshDeck().pop();
      run.player.push(revealed);
      run.message = 'Mystery revealed ' + cardName(revealed) + '.';
    } else {
      run.player.push(held);
      run.usedCard = true;
    }
  } else {
    run.player.push(run.deck.pop());
  }
  const total = score(run.player);
  if (total > 21) settle();
  else if (total === 21) stand();
  else render();
}

function render() {
  const [venue, player, dealer] = stages[run.stage];
  $('money').textContent = money(run.cash);
  $('stage').textContent = run.stage === 5 ? 'STAGE 06 / BOSS TABLE' : 'STAGE 0' + (run.stage + 1);
  $('venue').textContent = venue;
  $('player-name').textContent = player;
  $('dealer-name').textContent = dealer;
  $('player-health').value = run.playerHealth;
  $('dealer-health').value = run.dealerHealth;
  $('player-percent').textContent = run.playerHealth + '%';
  $('dealer-percent').textContent = run.dealerHealth + '%';
  if (paintedStage !== run.stage) {
    skyline($('city'), run.stage);
    portrait($('player-portrait'),run.stage * 2);
    portrait($('dealer-portrait'),run.stage * 2 + 1);
    $('player-portrait').setAttribute('aria-label',player + ' portrait');
    $('dealer-portrait').setAttribute('aria-label',dealer + ' portrait');
    paintedStage = run.stage;
  }
  $('route').replaceChildren(...stages.map(([name], i) => {
    const cleared = i < run.stage || (i === run.stage && ['clear','won'].includes(run.phase));
    const item = element('li',cleared ? 'cleared' : i === run.stage ? 'current' : '');
    if (i === run.stage) item.setAttribute('aria-current','step');
    item.setAttribute('aria-label','Stage ' + (i + 1) + ', ' + name + (cleared ? ', cleared' : ''));
    item.title = name;
    item.append(element('span','node',cleared ? '✓' : '0' + (i + 1)),element('span','route-name',name));
    if (i === 5) item.append(element('span','badge','BOSS'));
    return item;
  }));

  $('count').textContent = run.inventory.length;
  renderSpecialCards();

  const hidden = run.phase === 'playing';
  $('dealer-cards').replaceChildren(...run.dealer.map((card,i) => cardFace(hidden && i === 1 ? null : card)));
  $('player-cards').replaceChildren(...run.player.map(cardFace));
  $('dealer-score').textContent = run.dealer.length ? score(hidden ? run.dealer.slice(0,1) : run.dealer) + (hidden ? ' + ?' : '') : '–';
  $('player-score').textContent = run.player.length ? score(run.player) : '–';
  $('status').textContent = run.message || 'Take a seat. The stake is $1.00.';
  const controls = $('controls');
  if (hidden) controls.replaceChildren(button('HIT',()=>hit(),{primary:true,key:'H'}),button('STAND',stand,{key:'S'}));
  else if (run.phase === 'clear') controls.replaceChildren(button('CLAIM REWARD',openShop,{primary:true}));
  else if (['lost','won'].includes(run.phase)) controls.replaceChildren(button('NEW RUN',reset,{primary:true}));
  else controls.replaceChildren(button('DEAL $1',deal,{primary:true,key:'↵'}));
  save();
}

function renderSpecialCards() {
  const tray = $('special-cards');
  const mysteryCount = run.inventory.filter(isMystery).length;
  tray.hidden = !mysteryCount;
  tray.replaceChildren();
  if (!mysteryCount) return;
  tray.append(
    element('div','eyebrow','SPECIAL CARDS'),
    button('Mystery ×' + mysteryCount, () => {
      const index = run.inventory.findIndex(isMystery);
      if (index >= 0) hit(index);
    },{primary:true,disabled:run.phase !== 'playing'})
  );
}

function openCardCase() {
  const gallery = element('div','case-gallery');
  const summary = element('aside','case-summary');
  const counts = new Map();
  const quantities = element('ul');
  summary.append(element('h3','shop-label','Quantities'),quantities);

  run.inventory.forEach((card,index) => {
    const name = cardName(card);
    counts.set(name,(counts.get(name) ?? 0) + 1);
    const item = element('div','case-card');
    const play = button('Play',() => {
      dialog.close();
      hit(index);
    },{disabled:run.phase !== 'playing' || (run.usedCard && !isMystery(card))});
    play.setAttribute('aria-label','Play ' + name);
    item.append(cardFace(card),play);
    gallery.append(item);
  });

  for (const [name,count] of counts) {
    const row = element('li');
    row.append(element('span',null,name),element('strong',null,'×' + count));
    quantities.append(row);
  }
  if (!counts.size) {
    gallery.append(element('p','muted','Earn and buy cards after each stage.'));
    quantities.append(element('li','muted','Empty'));
  }
  const contents = element('div','case-contents');
  contents.append(gallery,summary);
  showModal('case','Card Case',[
    contents,
    button('BACK TO TABLE',()=>dialog.close(),{primary:true})
  ]);
}

function showModal(kind, title, children) {
  modal = kind;
  const heading = element('h2',null,title);
  heading.id = 'dialog-title';
  dialog.replaceChildren(heading,...children);
  if (!dialog.open) dialog.showModal();
}

function openShop() {
  if (run.phase !== 'clear') return;
  const finalShop = run.stage === stages.length - 1;
  const rewards = element('div','shop-grid');
  run.rewards.forEach((card, i) => {
    const item = element('div','shop-item');
    const chosen = run.rewardClaimed && run.rewardIndex === i;
    const claim = button(chosen ? 'Claimed' : 'Take card',() => {
      if (run.rewardClaimed) return;
      run.inventory.push(card);
      run.rewardClaimed = true;
      run.rewardIndex = i;
      render();
      openShop();
    },{primary:!run.rewardClaimed,disabled:run.rewardClaimed});
    item.append(cardFace(card),claim);
    rewards.append(item);
  });
  const grid = element('div','shop-grid');
  run.offers.forEach(offer => {
    const item = element('div','shop-item');
    item.append(cardFace(offer),button(offer.sold ? 'Sold' : money(offer.cost),() => {
      if (offer.sold || run.cash - offer.cost < (finalShop ? 0 : wager)) return;
      run.cash -= offer.cost;
      offer.sold = true;
      run.inventory.push({rank:offer.rank,suit:offer.suit});
      render();
      openShop();
    },{disabled:offer.sold || run.cash - offer.cost < (finalShop ? 0 : wager)}));
    grid.append(item);
  });
  showModal('shop','Stage Cleared',[
    element('p',null,finalShop
      ? 'The House is beaten. Pick one free souvenir before closing out your run.'
      : 'Pick one free card. Mystery reveals a random playing card when used.'),
    element('h3','shop-label','Free reward'),
    rewards,
    element('h3','shop-label','Card shop · ' + money(run.cash)),
    grid,
    button(finalShop ? 'FINISH RUN' : 'NEXT STAGE',() => {
      if (!run.rewardClaimed) return;
      dialog.close();
      if (finalShop) {
        run.phase = 'won';
        run.message = 'Circuit cleared! Cashing out at ' + money(run.cash) + '.';
        render();
      } else {
        Object.assign(run,{stage:run.stage+1,playerHealth:maxHealth,dealerHealth:maxHealth,phase:'ready'});
        deal();
      }
    },{primary:true,disabled:!run.rewardClaimed}),
    button('CLOSE',()=>dialog.close())
  ]);
}

function reset() {
  if (dialog.open) dialog.close();
  run = newRun();
  deal();
}

$('card-case').onclick = openCardCase;
$('rules').onclick = () => showModal('rules','Table Rules',[
  element('p',null,'Start with $8. Each hand costs $1 in game currency. Beat the dealer without going over 21. Aces count as 1 or 11, and face cards count as 10.'),
  element('p',null,'The dealer draws through 16 and stands on every 17, including soft 17. A regular win pays 1:1, a natural blackjack pays 3:2, and a tie returns your stake. The table uses Hit and Stand.'),
  element('p',null,'Both players start each stage at full health. The loser of each hand loses 25% health. A push deals no damage. Bring the dealer to zero health to earn $2, pick one of three free cards, and visit the shop. You can play one regular card from your case per hand. Mystery cards sit on the side and each reveals a random card when you play it during your turn. Your run ends if you run out of health or money for the next stake, or if you beat the boss.'),
  button('BACK TO TABLE',()=>dialog.close(),{primary:true})
]);
$('reset').onclick = () => {
  if (['lost','won'].includes(run.phase)) reset();
  else showModal('reset','Start a new run?',[
    element('p',null,'Your current bankroll, stage progress, and purchased cards will reset.'),
    button('START NEW RUN',reset,{primary:true}),button('KEEP PLAYING',()=>dialog.close())
  ]);
};
dialog.addEventListener('close',()=>{ modal = undefined; });
document.addEventListener('keydown',event => {
  if (dialog.open || modal || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === 'h') hit();
  if (key === 's') stand();
  if (key === 'enter' && !event.target.closest('button') && ['ready','result'].includes(run.phase)) deal();
});
if (run.phase === 'ready') deal();
else render();
