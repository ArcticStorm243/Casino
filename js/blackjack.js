renderTopbar("🃏 BLACKJACK");

const SUITS = ["♠", "♥", "♦", "♣"];
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

const $ = id => document.getElementById(id);
const betInput = $("bet");
setupBetButtons(betInput);

let shoe = [];
let player = [], dealer = [];
let bet = 0;
let playing = false;

// 6 Kartendecks, gemischt
function newShoe() {
  shoe = [];
  for (let d = 0; d < 6; d++)
    for (const s of SUITS)
      for (const r of RANKS) shoe.push({ r, s });
  for (let i = shoe.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shoe[i], shoe[j]] = [shoe[j], shoe[i]];
  }
}

function draw() {
  if (shoe.length < 52) newShoe();
  return shoe.pop();
}

function score(hand) {
  let total = 0, aces = 0;
  for (const c of hand) {
    if (c.r === "A") { total += 11; aces++; }
    else if (["J", "Q", "K"].includes(c.r)) total += 10;
    else total += parseInt(c.r, 10);
  }
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

const isBlackjack = hand => hand.length === 2 && score(hand) === 21;

function cardHTML(c, hidden = false) {
  if (hidden) return '<div class="card back"></div>';
  const red = c.s === "♥" || c.s === "♦" ? "red" : "";
  return `<div class="card ${red}">
    <div>${c.r}${c.s}</div><div class="mid">${c.s}</div><div class="bottom">${c.r}${c.s}</div>
  </div>`;
}

function render(hideDealer) {
  $("playerHand").innerHTML = player.map(c => cardHTML(c)).join("");
  $("dealerHand").innerHTML = dealer.map((c, i) => cardHTML(c, hideDealer && i === 1)).join("");
  $("playerScore").textContent = player.length ? `(${score(player)})` : "";
  $("dealerScore").textContent = dealer.length ? (hideDealer ? `(${score([dealer[0]])})` : `(${score(dealer)})`) : "";
}

function showActions(on) {
  $("actions").hidden = !on;
  $("betArea").hidden = on;
}

function deal() {
  bet = parseInt(betInput.value, 10);
  if (!Wallet.take(bet)) return;

  player = [draw(), draw()];
  dealer = [draw(), draw()];
  playing = true;
  setMessage($("msg"), "");
  render(true);
  showActions(true);
  $("doubleBtn").disabled = Wallet.get() < bet;

  if (isBlackjack(player) || isBlackjack(dealer)) endRound();
}

function hit() {
  player.push(draw());
  $("doubleBtn").disabled = true;
  render(true);
  if (score(player) >= 21) endRound();
}

function doubleDown() {
  if (!Wallet.take(bet)) return;
  bet *= 2;
  player.push(draw());
  render(true);
  endRound();
}

function endRound() {
  if (!playing) return;
  playing = false;

  const p = score(player);
  // Dealer zieht nur, wenn der Spieler nicht überkauft hat und kein Blackjack vorliegt
  if (p <= 21 && !isBlackjack(player) && !isBlackjack(dealer)) {
    while (score(dealer) < 17) dealer.push(draw());
  }
  render(false);

  const d = score(dealer);
  const msg = $("msg");
  let payout = 0;

  if (isBlackjack(player) && isBlackjack(dealer)) { payout = bet; setMessage(msg, "Beide Blackjack – Unentschieden."); }
  else if (isBlackjack(player)) { payout = Math.floor(bet * 2.5); setMessage(msg, `🃏 BLACKJACK! +${fmt(payout - bet)} Coins`, "win"); }
  else if (isBlackjack(dealer)) { setMessage(msg, "Dealer hat Blackjack.", "lose"); }
  else if (p > 21) { setMessage(msg, "Überkauft! Verloren.", "lose"); }
  else if (d > 21 || p > d) { payout = bet * 2; setMessage(msg, `🎉 Gewonnen! +${fmt(bet)} Coins`, "win"); }
  else if (p === d) { payout = bet; setMessage(msg, "Unentschieden – Einsatz zurück."); }
  else { setMessage(msg, "Dealer gewinnt.", "lose"); }

  Wallet.add(payout);
  showActions(false);
}

$("dealBtn").onclick = deal;
$("hitBtn").onclick = hit;
$("standBtn").onclick = endRound;
$("doubleBtn").onclick = doubleDown;
newShoe();
