renderTopbar("💣 MINES");

const SIZE = 25;
const $ = id => document.getElementById(id);
const betInput = $("bet");
setupBetButtons(betInput);

let bombs = new Set();
let revealed = 0, mineCount = 3, bet = 0;
let playing = false;

// Bomben-Auswahl 1–24
for (let i = 1; i <= 24; i++) {
  const o = document.createElement("option");
  o.value = o.textContent = i;
  if (i === 3) o.selected = true;
  $("mines").appendChild(o);
}

// Faire Quote mit 1% Hausvorteil
function multiplier(picks) {
  let m = 1;
  for (let i = 0; i < picks; i++) m *= (SIZE - i) / (SIZE - mineCount - i);
  return 0.99 * m;
}

function updateInfo() {
  $("mult").textContent = (revealed ? multiplier(revealed) : 1).toFixed(2) + "x";
  const left = SIZE - mineCount - revealed;
  $("next").textContent = playing && left > 0 ? multiplier(revealed + 1).toFixed(2) + "x" : "–";
}

function buildGrid() {
  const grid = $("grid");
  grid.innerHTML = "";
  for (let i = 0; i < SIZE; i++) {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.disabled = !playing;
    tile.onclick = () => reveal(i, tile);
    grid.appendChild(tile);
  }
}

function start() {
  bet = parseInt(betInput.value, 10);
  if (!Wallet.take(bet)) return;

  mineCount = parseInt($("mines").value, 10);
  bombs = new Set();
  while (bombs.size < mineCount) bombs.add(Math.floor(Math.random() * SIZE));
  revealed = 0;
  playing = true;

  buildGrid();
  setMessage($("msg"), "");
  $("startBtn").hidden = true;
  $("cashBtn").hidden = false;
  $("cashBtn").disabled = true;
  $("mines").disabled = true;
  updateInfo();
}

function reveal(i, tile) {
  if (!playing || tile.disabled) return;
  tile.disabled = true;

  if (bombs.has(i)) {
    tile.textContent = "💣";
    tile.classList.add("bomb");
    setMessage($("msg"), "💥 Bombe! Einsatz verloren.", "lose");
    end();
    return;
  }

  tile.textContent = "💎";
  tile.classList.add("gem");
  revealed++;
  $("cashBtn").disabled = false;
  updateInfo();

  // Alle Diamanten gefunden → automatisch auszahlen
  if (revealed === SIZE - mineCount) cashOut();
}

function cashOut() {
  if (!playing || revealed === 0) return;
  const win = Math.floor(bet * multiplier(revealed));
  Wallet.add(win);
  setMessage($("msg"), `✅ Ausgezahlt: ${fmt(win)} Coins (${multiplier(revealed).toFixed(2)}x)`, "win");
  end();
}

// Runde beenden und alle Felder aufdecken
function end() {
  playing = false;
  document.querySelectorAll(".tile").forEach((tile, i) => {
    if (!tile.textContent) {
      tile.textContent = bombs.has(i) ? "💣" : "💎";
      tile.classList.add("dim");
    }
    tile.disabled = true;
  });
  $("startBtn").hidden = false;
  $("cashBtn").hidden = true;
  $("mines").disabled = false;
  updateInfo();
}

$("startBtn").onclick = start;
$("cashBtn").onclick = cashOut;
buildGrid();
updateInfo();
