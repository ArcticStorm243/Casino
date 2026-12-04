renderTopbar("🚀 CRASH");

const $ = id => document.getElementById(id);
const canvas = $("crashCanvas");
const ctx = canvas.getContext("2d");
const betInput = $("bet");
setupBetButtons(betInput);

const SPEED = 0.09;   // wie schnell der Multiplikator steigt
let running = false, cashedOut = false;
let bet = 0, crashAt = 1, startTime = 0, current = 1;
let points = [];

// Absturzpunkt: 1% Hausvorteil, Chance auf mindestens x = 0.99 / x
function rollCrashPoint() {
  const r = Math.random();
  return Math.max(1, Math.floor(99 / (1 - r)) / 100);
}

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
  draw();
}

function draw(crashed = false) {
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  if (points.length < 2) return;

  const maxT = Math.max(8, points[points.length - 1].t);
  const maxM = Math.max(2, current);
  ctx.lineWidth = 4 * devicePixelRatio;
  ctx.strokeStyle = crashed ? "#ff5a5a" : "#f5c542";
  ctx.beginPath();
  points.forEach((p, i) => {
    const x = (p.t / maxT) * (w - 20) + 10;
    const y = h - 10 - ((p.m - 1) / (maxM - 1)) * (h - 40);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.stroke();
}

function start() {
  bet = parseInt(betInput.value, 10);
  if (!Wallet.take(bet)) return;

  crashAt = rollCrashPoint();
  running = true;
  cashedOut = false;
  current = 1;
  points = [{ t: 0, m: 1 }];
  startTime = performance.now();

  $("startBtn").hidden = true;
  $("cashBtn").hidden = false;
  $("mult").style.color = "";
  setMessage($("msg"), "");
  requestAnimationFrame(tick);
}

function tick(now) {
  if (!running) return;
  const t = (now - startTime) / 1000;
  current = Math.exp(SPEED * t);

  const auto = parseFloat($("auto").value);
  if (!cashedOut && auto >= 1.01 && current >= auto && auto <= crashAt) {
    current = auto;
    cashOut();
  }

  if (current >= crashAt) {
    current = crashAt;
    points.push({ t, m: current });
    crash();
    return;
  }

  points.push({ t, m: current });
  $("mult").textContent = current.toFixed(2) + "x";
  draw();
  requestAnimationFrame(tick);
}

function cashOut() {
  if (!running || cashedOut) return;
  cashedOut = true;
  const win = Math.floor(bet * current);
  Wallet.add(win);
  setMessage($("msg"), `✅ Ausgestiegen bei ${current.toFixed(2)}x – +${fmt(win)} Coins`, "win");
  $("cashBtn").hidden = true;
}

function crash() {
  running = false;
  $("mult").textContent = crashAt.toFixed(2) + "x";
  $("mult").style.color = "#ff5a5a";
  draw(true);
  if (!cashedOut) setMessage($("msg"), `💥 Abgestürzt bei ${crashAt.toFixed(2)}x – Einsatz verloren.`, "lose");

  const chip = document.createElement("span");
  chip.textContent = crashAt.toFixed(2) + "x";
  chip.style.color = crashAt >= 2 ? "#6ef08d" : "#ff7a7a";
  $("history").prepend(chip);
  while ($("history").children.length > 12) $("history").lastChild.remove();

  $("startBtn").hidden = false;
  $("cashBtn").hidden = true;
}

$("startBtn").onclick = start;
$("cashBtn").onclick = cashOut;
window.addEventListener("resize", resize);
resize();
