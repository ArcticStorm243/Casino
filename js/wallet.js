// Gemeinsames Guthaben (Spielgeld) für alle Spiele – gespeichert im Browser
const START_COINS = 1000;

const Wallet = {
  KEY: "casino_coins",

  get() {
    const v = parseInt(localStorage.getItem(this.KEY), 10);
    return isNaN(v) ? START_COINS : v;
  },

  set(v) {
    localStorage.setItem(this.KEY, Math.max(0, Math.floor(v)));
    this.render();
  },

  add(n) { this.set(this.get() + n); },

  // Zieht den Einsatz ab. Gibt false zurück, wenn zu wenig Geld da ist.
  take(n) {
    n = Math.floor(n);
    if (!n || n <= 0) { toast("Bitte einen gültigen Einsatz eingeben."); return false; }
    if (n > this.get()) { toast("Nicht genug Coins!"); return false; }
    this.set(this.get() - n);
    return true;
  },

  render() {
    document.querySelectorAll("[data-coins]").forEach(el => {
      el.textContent = this.get().toLocaleString("de-CH");
    });
    const refill = document.getElementById("refill");
    if (refill) refill.hidden = this.get() > 0;
  }
};

// Kopfzeile mit Zurück-Link, Titel und Guthaben
function renderTopbar(title, showBack = true) {
  const bar = document.createElement("header");
  bar.className = "topbar";
  bar.innerHTML = `
    ${showBack ? '<a class="back" href="index.html?lobby">← Lobby</a>' : "<span></span>"}
    <h1>${title}</h1>
    <div style="display:flex;gap:8px;align-items:center">
      <button id="refill" class="btn small" hidden>+${START_COINS} Coins</button>
      <div class="balance"><span class="coin">🪙</span><span data-coins>0</span></div>
    </div>`;
  document.body.prepend(bar);
  document.getElementById("refill").onclick = () => {
    Wallet.set(START_COINS);
    toast(`Du hast wieder ${START_COINS} Coins.`);
  };
  Wallet.render();
}

function toast(text) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// Knöpfe ½, x2 und Max für ein Einsatz-Feld
function setupBetButtons(input) {
  const row = input.parentElement;
  row.querySelectorAll("[data-bet]").forEach(btn => {
    btn.onclick = () => {
      const v = parseInt(input.value, 10) || 0;
      if (btn.dataset.bet === "half") input.value = Math.max(1, Math.floor(v / 2));
      if (btn.dataset.bet === "double") input.value = Math.min(Wallet.get(), v * 2) || 1;
      if (btn.dataset.bet === "max") input.value = Wallet.get();
    };
  });
}

function setMessage(el, text, type = "") {
  el.textContent = text;
  el.className = "message " + type;
}

const fmt = n => Math.floor(n).toLocaleString("de-CH");
