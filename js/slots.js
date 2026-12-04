renderTopbar("🎰 SLOTS");

// Symbol, Häufigkeit (Gewicht), Gewinn bei 3 gleichen
const SYMBOLS = [
  { s: "🍒", w: 30, pay: 5 },
  { s: "🍋", w: 25, pay: 8 },
  { s: "🔔", w: 20, pay: 15 },
  { s: "⭐", w: 12, pay: 25 },
  { s: "💎", w: 8, pay: 50 },
  { s: "7️⃣", w: 5, pay: 100 }
];
const TOTAL_WEIGHT = SYMBOLS.reduce((a, b) => a + b.w, 0);

const reels = document.querySelectorAll(".reel");
const betInput = document.getElementById("bet");
const spinBtn = document.getElementById("spinBtn");
const msg = document.getElementById("msg");
setupBetButtons(betInput);

function randomSymbol() {
  let r = Math.random() * TOTAL_WEIGHT;
  for (const sym of SYMBOLS) {
    if (r < sym.w) return sym;
    r -= sym.w;
  }
  return SYMBOLS[0];
}

function spin() {
  const bet = parseInt(betInput.value, 10);
  if (!Wallet.take(bet)) return;

  spinBtn.disabled = true;
  setMessage(msg, "");
  const result = [randomSymbol(), randomSymbol(), randomSymbol()];

  // Jede Walze dreht etwas länger als die vorherige
  reels.forEach((reel, i) => {
    const timer = setInterval(() => {
      reel.textContent = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].s;
    }, 70);
    setTimeout(() => {
      clearInterval(timer);
      reel.textContent = result[i].s;
      if (i === reels.length - 1) finish(result, bet);
    }, 700 + i * 450);
  });
}

function finish(result, bet) {
  const [a, b, c] = result.map(r => r.s);
  let win = 0;

  if (a === b && b === c) win = bet * result[0].pay;
  else if (a === b || b === c || a === c) win = bet;

  if (win > bet) setMessage(msg, `🎉 Gewonnen: ${fmt(win)} Coins!`, "win");
  else if (win === bet) setMessage(msg, "2 gleiche – Einsatz zurück.");
  else setMessage(msg, "Leider nichts.", "lose");

  Wallet.add(win);
  spinBtn.disabled = false;
}

spinBtn.onclick = spin;
document.addEventListener("keydown", e => {
  if (e.code === "Space" && !spinBtn.disabled) { e.preventDefault(); spin(); }
});
