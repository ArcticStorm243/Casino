renderTopbar("🎡 ROULETTE");

const REDS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const colorOf = n => (n === 0 ? "green" : REDS.includes(n) ? "red" : "black");

const $ = id => document.getElementById(id);
const bets = {};          // z. B. { "n:17": 10, "red": 25 }
let spinning = false;

// Wann gewinnt eine Wette und mit welchem Faktor (inkl. Einsatz)
function payoutFactor(key, n) {
  if (key.startsWith("n:")) return parseInt(key.slice(2), 10) === n ? 36 : 0;
  if (n === 0) return 0;
  switch (key) {
    case "red": return colorOf(n) === "red" ? 2 : 0;
    case "black": return colorOf(n) === "black" ? 2 : 0;
    case "even": return n % 2 === 0 ? 2 : 0;
    case "odd": return n % 2 === 1 ? 2 : 0;
    case "low": return n <= 18 ? 2 : 0;
    case "high": return n >= 19 ? 2 : 0;
    case "d1": return n <= 12 ? 3 : 0;
    case "d2": return n >= 13 && n <= 24 ? 3 : 0;
    case "d3": return n >= 25 ? 3 : 0;
  }
  return 0;
}

function makeCell(parent, key, label, cls = "") {
  const el = document.createElement("div");
  el.className = "r-cell " + cls;
  el.dataset.key = key;
  el.textContent = label;
  el.onclick = () => placeBet(key);
  parent.appendChild(el);
}

// Spielfeld bauen
function buildBoard() {
  const board = $("board");
  makeCell(board, "n:0", "0", "green zero");
  for (let row = 3; row >= 1; row--) {
    for (let col = 0; col < 12; col++) {
      const n = col * 3 + row;
      makeCell(board, "n:" + n, n, colorOf(n));
    }
  }
  makeCell($("dozens"), "d1", "1–12");
  makeCell($("dozens"), "d2", "13–24");
  makeCell($("dozens"), "d3", "25–36");

  const out = $("outside");
  makeCell(out, "low", "1–18");
  makeCell(out, "even", "Gerade");
  makeCell(out, "red", "Rot", "red");
  makeCell(out, "black", "Schwarz", "black");
  makeCell(out, "odd", "Ungerade");
  makeCell(out, "high", "19–36");
}

function placeBet(key) {
  if (spinning) return;
  const chip = parseInt($("chip").value, 10);
  if (!Wallet.take(chip)) return;
  bets[key] = (bets[key] || 0) + chip;
  renderChips();
}

function renderChips() {
  document.querySelectorAll(".r-cell").forEach(cell => {
    cell.querySelector(".chip")?.remove();
    const amount = bets[cell.dataset.key];
    if (amount) {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = amount;
      cell.appendChild(chip);
    }
  });
  $("total").textContent = fmt(Object.values(bets).reduce((a, b) => a + b, 0));
}

function clearBets(refund) {
  for (const key in bets) {
    if (refund) Wallet.add(bets[key]);
    delete bets[key];
  }
  renderChips();
}

function spin() {
  if (spinning) return;
  if (!Object.keys(bets).length) { toast("Setze zuerst einen Chip."); return; }

  spinning = true;
  $("spinBtn").disabled = $("clearBtn").disabled = true;
  setMessage($("msg"), "Die Kugel rollt...");

  const resultEl = $("result");
  const final = Math.floor(Math.random() * 37);
  let ticks = 0;

  const timer = setInterval(() => {
    const n = Math.floor(Math.random() * 37);
    resultEl.textContent = n;
    resultEl.style.background = colorOf(n) === "red" ? "#b32424" : colorOf(n) === "green" ? "#12803f" : "#151515";
    if (++ticks > 25) {
      clearInterval(timer);
      resultEl.textContent = final;
      resultEl.style.background = colorOf(final) === "red" ? "#b32424" : colorOf(final) === "green" ? "#12803f" : "#151515";
      finish(final);
    }
  }, 80);
}

function finish(n) {
  let stake = 0, win = 0;
  for (const key in bets) {
    stake += bets[key];
    win += bets[key] * payoutFactor(key, n);
  }
  Wallet.add(win);

  const name = { red: "Rot", black: "Schwarz", green: "Grün" }[colorOf(n)];
  if (win > stake) setMessage($("msg"), `${n} ${name} – Gewonnen: ${fmt(win)} Coins!`, "win");
  else if (win > 0) setMessage($("msg"), `${n} ${name} – ${fmt(win)} Coins zurück.`);
  else setMessage($("msg"), `${n} ${name} – Verloren.`, "lose");

  clearBets(false);
  spinning = false;
  $("spinBtn").disabled = $("clearBtn").disabled = false;
}

buildBoard();
$("spinBtn").onclick = spin;
$("clearBtn").onclick = () => clearBets(true);
