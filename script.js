/*
  ============================================================
  SCRIPT.JS  =  IL COMPORTAMENTO DELLA TESI
  ============================================================
  Qui c'è il codice che:
    - fa girare le pagine con "Scorri" e "Indietro"
    - collega i due pulsanti finali (sito e tesi)
    - crea e fa muovere le foglie di vite della pagina 4

  COSE CHE PUOI CAMBIARE (sezione 1):
    1. SITE_URL / PDF_URL      -> indirizzo del sito e file della tesi
    2. REVEAL_DELAY            -> quando le foglie iniziano a cadere
    3. FALL_SPREAD, FALL_TIME  -> quanto è lenta la caduta
    4. COVER_COLS, COVER_ROWS, REST_COUNT, AMBIENT_COUNT
                               -> quante foglie ci sono

  Il resto del file NON va modificato.
  ============================================================
*/


/* ============================================================
   1. IMPOSTAZIONI (le uniche da cambiare)
   ============================================================ */

/* Indirizzo del sito del progetto (si apre in una nuova scheda) */
var SITE_URL = "https://antoniopenna91.github.io/pw-feudi-sostenibilita/";

/* PDF della tesi (si apre in una nuova scheda).
   Il file sta nella cartella "pdf" del repository. */
var PDF_URL = "pdf/tesi_a_penna.pdf";

/* Millisecondi di attesa, DOPO che la pagina 4 si è aperta,
   prima che le foglie inizino a cadere (1800 = 1,8 secondi). */
var REVEAL_DELAY = 1800;

/* VELOCITÀ DELLA CADUTA (in secondi)
   FALL_SPREAD = entro quanti secondi iniziano a cadere tutte le foglie.
                 Più alto = si staccano una alla volta, più a lungo.
   FALL_TIME_MIN / FALL_TIME_MAX = durata della caduta di ogni foglia.
                 Più alti = cadono più lentamente. */
var FALL_SPREAD = 5.5;
var FALL_TIME_MIN = 4.5;
var FALL_TIME_MAX = 7.5;

/* NUMERO DI FOGLIE
   COVER_COLS x COVER_ROWS = foglie che coprono la pagina all'inizio (5 x 9 = 45)
   REST_COUNT    = quante di queste si posano sul foglio e restano lì
   AMBIENT_COUNT = foglie che continuano a cadere dopo, a ripetizione */
var COVER_COLS = 5;
var COVER_ROWS = 9;
var REST_COUNT = 14;
var AMBIENT_COUNT = 8;


/* ============================================================
   2. PREPARAZIONE
   ============================================================ */

/* Elenco di tutti i fogli, nell'ordine in cui compaiono nel file HTML */
var sheets = Array.prototype.slice.call(document.querySelectorAll('.sheet'));

/* Pagina attuale: 0 = pagina 1, 1 = pagina 2, ecc. */
var current = 0;

/* Serve a ignorare i tocchi mentre il foglio sta girando */
var busy = false;

/* Durata del giro in millisecondi (1250 = 1,25 secondi).
   Deve essere poco più lunga di --flip-time in style.css (1.15s). */
var TURN_MS = 1250;

/* Impila i fogli: il primo sta sopra a tutti.
   I fogli sotto restano in ombra finché non tocca a loro. */
sheets.forEach(function (sheet, i) {
  sheet.style.zIndex = sheets.length - i;
  if (i > 0) {
    sheet.classList.add('waiting');
  }
});

/* La pagina del finale (la 4) e il suo strato di foglie */
var finale = document.getElementById('finale');
var leafField = finale ? finale.querySelector('.leaf-field') : null;

/* Vale true se il telefono ha le animazioni ridotte nelle impostazioni */
var calmMotion = !!(window.matchMedia &&
                    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* Collega i due pulsanti finali ai loro indirizzi */
var siteLink = document.getElementById('link-sito');
var tesiLink = document.getElementById('link-tesi');
if (siteLink) siteLink.href = SITE_URL;
if (tesiLink) tesiLink.href = PDF_URL;


/* ============================================================
   3. IL DISEGNO DELLA FOGLIA DI VITE
   La forma è già pronta: contorno con lobi e dentini, nervature
   e picciolo. NON modificare i numeri di LEAF_SHAPE e LEAF_VEINS.
   Puoi invece cambiare i colori in LEAF_PALETTES.
   ============================================================ */

/* Contorno della foglia (5 lobi, bordo dentellato) */
var LEAF_SHAPE = "M49.9 68.9 L49.5 69.6 L49.2 70.3 L48.8 71.2 L48.3 72.2 L47.8 73.3 L47.4 73.3 L47.0 72.9 L46.5 73.3 L45.8 74.5 L45.0 75.7 L44.2 76.8 L43.2 77.9 L42.3 78.9 L41.7 78.7 L41.4 78.0 L40.7 78.1 L39.7 78.8 L38.7 79.4 L37.7 80.0 L36.6 80.6 L35.5 81.1 L35.0 80.4 L34.9 79.4 L34.2 79.1 L33.1 79.5 L31.9 79.8 L30.6 80.1 L29.3 80.4 L28.0 80.6 L27.7 79.8 L27.8 78.5 L27.3 77.9 L26.0 77.9 L24.8 77.9 L23.6 77.7 L22.4 77.5 L21.3 77.2 L21.6 75.9 L22.4 74.4 L22.5 73.4 L21.7 72.9 L21.0 72.3 L20.4 71.7 L19.8 71.0 L19.3 70.3 L20.2 69.0 L21.6 67.6 L22.1 66.7 L21.7 66.0 L21.3 65.3 L20.8 64.6 L20.4 63.9 L19.8 63.2 L20.6 62.3 L21.8 61.3 L22.1 60.6 L21.3 59.9 L20.4 59.2 L19.5 58.4 L18.5 57.6 L17.5 56.7 L17.8 55.9 L18.7 55.1 L18.6 54.3 L17.4 53.3 L16.2 52.2 L15.0 51.0 L13.8 49.8 L12.6 48.5 L13.1 47.6 L14.4 47.0 L14.6 46.0 L13.8 44.6 L13.0 43.3 L12.4 41.8 L11.9 40.4 L11.5 39.0 L13.0 38.5 L15.2 38.5 L16.3 38.0 L16.4 36.8 L16.6 35.7 L17.0 34.7 L17.4 33.7 L18.0 32.8 L20.0 33.0 L22.4 33.8 L23.9 33.9 L24.5 33.2 L25.2 32.5 L25.8 31.8 L26.5 31.2 L27.1 30.5 L28.7 31.0 L30.6 32.0 L31.7 32.1 L32.1 31.2 L32.5 30.3 L32.9 29.3 L33.3 28.3 L33.7 27.1 L34.8 27.3 L36.1 27.9 L36.9 27.6 L37.3 26.2 L37.7 24.8 L38.2 23.2 L38.7 21.7 L39.3 20.1 L40.4 20.2 L41.7 21.1 L42.6 20.9 L43.4 19.4 L44.2 18.1 L45.1 16.7 L46.1 15.5 L47.1 14.4 L48.3 15.4 L49.5 17.2 L50.5 17.8 L51.6 17.1 L52.7 16.6 L53.8 16.3 L55.0 16.0 L56.1 15.9 L56.9 17.8 L57.5 20.3 L58.2 21.6 L59.2 21.8 L60.1 22.0 L61.1 22.3 L62.0 22.6 L62.9 23.0 L63.2 24.8 L63.2 27.2 L63.7 28.4 L64.5 28.5 L65.4 28.7 L66.4 28.8 L67.4 28.8 L68.4 28.8 L68.7 30.1 L68.6 31.7 L69.2 32.4 L70.4 32.1 L71.7 31.9 L73.1 31.6 L74.6 31.4 L76.2 31.1 L76.6 32.1 L76.5 33.5 L77.2 34.2 L78.8 34.1 L80.4 34.0 L82.0 34.1 L83.6 34.3 L85.2 34.5 L85.0 35.9 L84.2 37.7 L84.3 38.8 L85.5 39.3 L86.5 40.0 L87.4 40.7 L88.3 41.6 L89.0 42.5 L87.8 44.1 L85.9 45.8 L85.1 47.1 L85.3 48.0 L85.5 49.0 L85.6 49.9 L85.7 50.9 L85.6 51.9 L84.0 53.1 L81.9 54.2 L80.8 55.2 L80.8 56.0 L80.9 56.8 L80.9 57.6 L81.0 58.4 L81.2 59.2 L80.0 60.0 L78.3 60.6 L77.8 61.3 L78.2 62.1 L78.6 62.9 L79.1 63.8 L79.7 64.7 L80.3 65.7 L79.5 66.3 L78.3 66.8 L78.0 67.5 L78.6 68.5 L79.2 69.6 L79.7 70.8 L80.2 71.9 L80.6 73.1 L79.5 73.5 L77.9 73.6 L77.2 74.2 L77.3 75.2 L77.2 76.2 L77.1 77.2 L76.9 78.1 L76.6 79.0 L75.0 78.8 L73.1 78.2 L71.9 78.2 L71.4 78.9 L70.9 79.4 L70.3 80.0 L69.7 80.5 L69.1 81.0 L67.7 80.4 L66.0 79.4 L64.9 79.1 L64.4 79.5 L63.8 79.8 L63.2 80.2 L62.6 80.4 L61.9 80.7 L60.7 79.8 L59.4 78.4 L58.5 77.7 L57.9 77.7 L57.2 77.6 L56.6 77.5 L56.0 77.3 L55.4 77.0 L54.5 75.6 L53.5 73.6 L52.9 72.5 L52.4 72.2 L52.0 71.9 L51.6 71.7 L51.3 71.6 L50.9 71.7 L50.5 70.6 L50.1 69.3 Z";

/* Nervature: una centrale, quattro laterali e le ramificazioni */
var LEAF_VEINS = "M50.0 63.0 Q50.0 41.5 50.0 20.0 M50.0 50.1 L42.0 41.2 M50.0 50.1 L58.0 41.2 M50.0 40.6 L42.5 32.3 M50.0 40.6 L57.5 32.3 M50.0 32.0 L42.9 24.2 M50.0 32.0 L57.1 24.2 M50.0 63.0 Q67.1 53.9 81.8 41.1 M62.7 54.2 L65.1 44.1 M62.7 54.2 L73.0 55.6 M71.0 48.5 L73.2 39.1 M71.0 48.5 L80.6 49.8 M50.0 63.0 Q32.9 53.9 18.2 41.1 M37.3 54.2 L27.0 55.6 M37.3 54.2 L34.9 44.1 M29.0 48.5 L19.4 49.8 M29.0 48.5 L26.8 39.1 M50.0 63.0 Q61.0 70.0 73.7 72.8 M63.1 68.4 L69.3 66.2 M63.1 68.4 L65.9 74.4 M50.0 63.0 Q39.0 70.0 26.3 72.8 M36.9 68.4 L34.1 74.4 M36.9 68.4 L30.7 66.2";

/* Picciolo (il gambo) */
var LEAF_STEM = "M50 63 C49 73 52 84 50 95";

/* COLORI delle foglie. Ogni riga è una foglia d'autunno con 4 colori:
   [centro verdastro, zona intermedia, zona esterna, bordo scuro].
   Per aggiungere una varietà copia una riga e cambia i codici colore. */
var LEAF_PALETTES = [
  ["#8a8a2e", "#d9a53a", "#b5471f", "#7a2a14"],   /* ruggine */
  ["#a07a2a", "#c9552a", "#a3322a", "#6d1c1c"],   /* rosso */
  ["#8d9a3a", "#e3bb4a", "#d58f26", "#8f5a14"],   /* oro */
  ["#8a7a2e", "#b0502e", "#8b2a42", "#521425"],   /* bordeaux */
  ["#6f8a2e", "#8f9a3a", "#b0932e", "#6a5a1e"],   /* ancora verde-oliva */
  ["#8c8a2e", "#e6a032", "#cf6a24", "#8a3a14"],   /* arancio */
  ["#8a7a35", "#b8832f", "#7a4a25", "#4a2a14"],   /* marrone */
  ["#8a8f33", "#d8ad3c", "#c8892a", "#86581a"]    /* ocra */
];

/* Crea una volta sola i "modelli" (forma, sfumature di colore, piega)
   che tutte le foglie riutilizzano. Restano invisibili nella pagina. */
function buildLeafDefs() {
  var html =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<path id="vl-shape" d="' + LEAF_SHAPE + '"/>' +
    '<path id="vl-veins" fill="none" d="' + LEAF_VEINS + '"/>';

  /* Una sfumatura (centro -> bordo) per ogni colore */
  LEAF_PALETTES.forEach(function (p, i) {
    html +=
      '<radialGradient id="vg' + i + '" cx="50%" cy="78%" r="80%">' +
        '<stop offset="0" stop-color="' + p[0] + '"/>' +
        '<stop offset=".3" stop-color="' + p[1] + '"/>' +
        '<stop offset=".65" stop-color="' + p[2] + '"/>' +
        '<stop offset="1" stop-color="' + p[3] + '"/>' +
      '</radialGradient>';
  });

  /* La "piega" lungo la nervatura centrale: metà foglia più chiara
     e metà più scura, per dare volume */
  html +=
    '<linearGradient id="vl-fold" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#fff8dc" stop-opacity=".2"/>' +
      '<stop offset=".46" stop-color="#fff8dc" stop-opacity=".04"/>' +
      '<stop offset=".5" stop-color="#000" stop-opacity="0"/>' +
      '<stop offset=".54" stop-color="#000" stop-opacity=".1"/>' +
      '<stop offset="1" stop-color="#1e0a00" stop-opacity=".22"/>' +
    '</linearGradient></defs></svg>';

  var holder = document.createElement('div');
  holder.innerHTML = html;
  document.body.appendChild(holder.firstChild);
}

/* Numero casuale tra a e b */
function rand(a, b) {
  return a + Math.random() * (b - a);
}

/* Imposta le variabili CSS di una foglia (le legge style.css) */
function setVars(el, vars) {
  for (var name in vars) {
    el.style.setProperty('--' + name, vars[name]);
  }
}

/* Scrive un numero come pixel (es. 12.3px) */
function px(n) {
  return n.toFixed(1) + 'px';
}

/* Crea una foglia completa: ombra (se serve) + foglia con
   sfumatura, piega, nervature e picciolo. "kind" è il tipo:
   leaf-cover (foglie che coprono) oppure leaf-amb (foglie in aria). */
function makeLeaf(kind, withShadow) {
  var el = document.createElement('div');
  el.className = 'leaf ' + kind;

  /* L'ombra sul foglio: tre sagome sovrapposte e via via più larghe,
     così il bordo risulta sfumato (senza filtri pesanti) */
  var shadow = '';
  if (withShadow) {
    shadow =
      '<div class="leaf-shadow"><svg class="leaf-svg" viewBox="0 0 100 100">' +
        '<use href="#vl-shape" fill="#1e0e06" opacity=".14" transform="translate(50 60) scale(1.14) translate(-50 -60)"/>' +
        '<use href="#vl-shape" fill="#1e0e06" opacity=".14" transform="translate(50 60) scale(1.07) translate(-50 -60)"/>' +
        '<use href="#vl-shape" fill="#1e0e06" opacity=".2"/>' +
      '</svg></div>';
  }

  var palette = Math.floor(Math.random() * LEAF_PALETTES.length);

  el.innerHTML = shadow +
    '<svg class="leaf-svg leaf-body" viewBox="0 0 100 100">' +
      /* picciolo */
      '<path d="' + LEAF_STEM + '" fill="none" stroke="#6a4a22" stroke-width="3" stroke-linecap="round"/>' +
      /* foglia con sfumatura di colore e bordo */
      '<use href="#vl-shape" fill="url(#vg' + palette + ')" stroke="rgba(50,20,10,.4)" stroke-width="1" stroke-linejoin="round"/>' +
      /* piega luce/ombra */
      '<use href="#vl-shape" fill="url(#vl-fold)"/>' +
      /* nervature: una linea scura e una chiara accanto, per dare rilievo */
      '<use href="#vl-veins" stroke="rgba(45,20,8,.45)" stroke-width="1.3" stroke-linecap="round"/>' +
      '<use href="#vl-veins" stroke="rgba(255,240,200,.3)" stroke-width=".6" stroke-linecap="round" transform="translate(.7 .7)"/>' +
    '</svg>';

  /* Valori casuali propri di ogni foglia:
     tx, ty = inclinazione in 3D (gradi), sw = ritmo dell'ondeggiamento,
     fl = ritmo dello svolazzo, amp = ampiezza dello svolazzo */
  setVars(el, {
    tx: rand(-24, 24).toFixed(0),
    ty: rand(-24, 24).toFixed(0),
    sw: rand(2.5, 4.5).toFixed(2) + 's',
    fl: rand(0.9, 1.8).toFixed(2) + 's',
    amp: rand(6, 16).toFixed(0) + 'px'
  });
  return el;
}


/* ============================================================
   4. LE FOGLIE: creazione e posizionamento
   ============================================================ */
var coverLeaves = [];     /* foglie che coprono, poi cadono o si posano */
var ambientLeaves = [];   /* foglie che cadono di continuo */

/* Crea tutti gli elementi (le posizioni si decidono più avanti,
   ogni volta che la pagina 4 si apre) */
function buildLeaves() {
  if (!leafField) return;
  buildLeafDefs();
  var frag = document.createDocumentFragment();
  var r, c, i, el;

  for (r = 0; r < COVER_ROWS; r++) {
    for (c = 0; c < COVER_COLS; c++) {
      el = makeLeaf('leaf-cover', true);
      coverLeaves.push({
        el: el, col: c, row: r,
        sf: rand(0.26, 0.38),      /* grandezza rispetto alla larghezza della pagina */
        jx: rand(-0.5, 0.5),       /* scostamento casuale dalla griglia */
        jy: rand(-0.5, 0.5),
        rot: rand(-180, 180)       /* rotazione iniziale */
      });
      frag.appendChild(el);
    }
  }

  for (i = 0; i < AMBIENT_COUNT; i++) {
    el = makeLeaf('leaf-amb', false);
    ambientLeaves.push({ el: el, sf: rand(0.1, 0.17) });
    frag.appendChild(el);
  }

  leafField.appendChild(frag);
}

buildLeaves();

/* ---- Funzioni di aiuto per il posizionamento ---- */

/* Vero se un cerchio (centro cx,cy e raggio rad) tocca un rettangolo */
function circleHitsRect(cx, cy, rad, z) {
  var nx = Math.max(z.l, Math.min(cx, z.r));
  var ny = Math.max(z.t, Math.min(cy, z.b));
  var dx = cx - nx, dy = cy - ny;
  return dx * dx + dy * dy < rad * rad;
}

/* Ombra sotto la foglia: quanto è spostata (verso il basso a destra,
   come se la luce arrivasse da in alto a sinistra).
   k = 0 foglia appoggiata sul foglio, k = 1 foglia sollevata.
   La rotazione della foglia viene compensata, così l'ombra
   cade sempre dallo stesso lato. */
function shadowVec(size, k, rotDeg) {
  var ox = size * (0.03 + 0.13 * k);
  var oy = size * (0.05 + 0.23 * k);
  var a = rotDeg * Math.PI / 180;
  return {
    x: ox * Math.cos(a) + oy * Math.sin(a),
    y: -ox * Math.sin(a) + oy * Math.cos(a)
  };
}

function setShadow(el, size, rotFrom, rotTo) {
  var s0 = shadowVec(size, 0, rotFrom);   /* all'inizio: appoggiata */
  var s1 = shadowVec(size, 1, rotFrom);   /* a metà caduta: sollevata */
  var s2 = shadowVec(size, 0, rotTo);     /* alla fine: di nuovo appoggiata */
  setVars(el, {
    s0x: px(s0.x), s0y: px(s0.y),
    s1x: px(s1.x), s1y: px(s1.y),
    s2x: px(s2.x), s2y: px(s2.y)
  });
}

/* Cerca un punto dove la foglia può posarsi: dentro lo schermo (anche
   un po' tagliata dal bordo), lontano dal testo e dai pulsanti
   e senza ammucchiarsi sulle altre foglie già posate. */
function findRestSpot(size, W, H, zones, taken) {
  var rad = size * 0.34;
  var tries, x, y, ok, i;
  for (tries = 0; tries < 120; tries++) {
    x = rand(-0.2 * size, W + 0.2 * size);
    y = rand(-0.2 * size, H + 0.2 * size);
    ok = true;
    for (i = 0; i < zones.length && ok; i++) {
      if (circleHitsRect(x, y, rad, zones[i])) ok = false;
    }
    for (i = 0; i < taken.length && ok; i++) {
      var dx = x - taken[i].x, dy = y - taken[i].y;
      if (Math.sqrt(dx * dx + dy * dy) < (rad + taken[i].rad) * 0.95) ok = false;
    }
    if (ok) return { x: x, y: y, rad: rad };
  }
  /* Se non trova posto, la mette lungo il bordo in basso */
  return { x: rand(0, W), y: H + 0.1 * size, rad: rad };
}

/* Prepara le foglie ogni volta che si apre la pagina 4:
   posizioni, quali si posano e dove, tempi di caduta. */
function prepareFinale() {
  if (!leafField || !coverLeaves.length) return;

  var W = leafField.offsetWidth || 390;
  var H = leafField.offsetHeight || 844;
  var box = leafField.getBoundingClientRect();

  /* Le "zone vietate": la frase, i due pulsanti e il pulsante Indietro.
     Le foglie che si posano le evitano, così restano sempre scoperti. */
  var zones = [];
  ['.finale-msg', '.choice', '.prev'].forEach(function (sel) {
    Array.prototype.forEach.call(finale.querySelectorAll(sel), function (n) {
      var b = n.getBoundingClientRect();
      zones.push({
        l: b.left - box.left - 10, t: b.top - box.top - 10,
        r: b.right - box.left + 10, b: b.bottom - box.top + 10
      });
    });
  });

  /* Scelta casuale di quali foglie si posano (le altre cadono via) */
  var order = coverLeaves.slice().sort(function () { return Math.random() - 0.5; });
  var resting = order.slice(0, REST_COUNT);
  var taken = [];

  coverLeaves.forEach(function (L) {
    var size = W * L.sf;
    var cx = (L.col + 0.5) * (W / COVER_COLS) + L.jx * (W / COVER_COLS) * 0.9;
    var cy = (L.row + 0.5) * (H / COVER_ROWS) + L.jy * (H / COVER_ROWS) * 0.9;
    var el = L.el;

    el.style.left = px(cx - size / 2);
    el.style.top = px(cy - size / 2);
    setVars(el, { sz: px(size), r: L.rot.toFixed(0) });

    if (resting.indexOf(L) !== -1) {
      /* --- Foglia che si posa sul foglio --- */
      el.classList.add('rest');
      var spot = findRestSpot(size, W, H, zones, taken);
      taken.push(spot);
      var rf = rand(-180, 180);
      setVars(el, {
        fx: px(spot.x - cx), fy: px(spot.y - cy),   /* di quanto si sposta */
        rf: rf.toFixed(0),                           /* rotazione finale */
        d: rand(0.5, FALL_SPREAD).toFixed(2) + 's',
        t: rand(3, 4.8).toFixed(2) + 's'
      });
      setShadow(el, size, L.rot, rf);
    } else {
      /* --- Foglia che cade fuori dallo schermo --- */
      el.classList.remove('rest');
      var spin = rand(-360, 360);
      /* Le foglie sopra frase e pulsanti cadono per prime */
      var near = zones.some(function (z) {
        return circleHitsRect(cx, cy, size * 0.55, {
          l: z.l - 20, t: z.t - 20, r: z.r + 20, b: z.b + 20 });
      });
      setVars(el, {
        fx: px(rand(-0.16, 0.16) * W),
        fy: px(H - (cy - size / 2) + size * 0.5),
        spin: spin.toFixed(0),
        d: (near ? rand(0, 2) : rand(0.8, FALL_SPREAD)).toFixed(2) + 's',
        t: rand(FALL_TIME_MIN, FALL_TIME_MAX).toFixed(2) + 's'
      });
      setShadow(el, size, L.rot, L.rot + spin);
    }
  });

  /* Foglie "in aria": partono sopra lo schermo e cadono a ripetizione */
  ambientLeaves.forEach(function (A) {
    var size = W * A.sf;
    A.el.style.left = px(rand(-0.05, 0.95) * W);
    A.el.style.top = '0';
    setVars(A.el, {
      sz: px(size),
      r: rand(-180, 180).toFixed(0),
      spin: rand(-400, 400).toFixed(0),
      fx: px(rand(-0.18, 0.18) * W),
      fy: px(H + size * 2),
      d: (1 + rand(0, 9)).toFixed(2) + 's',
      t: rand(9, 16).toFixed(2) + 's'
    });
  });
}


/* ============================================================
   5. FINALE: avvio e ripristino della pagina 4
   - "active"   = la pagina 4 è aperta: le foglie ondeggiano e
                  coprono frase e pulsanti
   - "revealed" = le foglie cadono o si posano e frase e pulsanti compaiono
   ============================================================ */
var revealTimer = null;

function startFinale() {
  if (!finale) return;
  prepareFinale();                          /* decide dove vanno le foglie */
  finale.classList.add('active');
  clearTimeout(revealTimer);
  /* Con animazioni ridotte salta l'attesa e mostra subito tutto */
  revealTimer = setTimeout(function () {
    finale.classList.add('revealed');
  }, calmMotion ? 0 : TURN_MS + REVEAL_DELAY);
}

function stopFinale() {
  if (!finale) return;
  clearTimeout(revealTimer);
  finale.classList.remove('active');
  finale.classList.remove('revealed');      /* così, tornando, l'effetto riparte */
}


/* ============================================================
   6. SCORRI: va alla pagina successiva
   ============================================================ */
function goNext() {

  /* Se sta già girando, oppure siamo sull'ultima pagina, non fa nulla.
     (Dalla pagina 4 si va al sito o alla tesi coi due pulsanti.) */
  if (busy || current >= sheets.length - 1) return;

  busy = true;

  var leaving = sheets[current];        /* foglio che se ne va */
  var arriving = sheets[current + 1];   /* foglio che appare sotto */

  /* Se sta per apparire la pagina 4, parte l'effetto foglie */
  if (arriving === finale) startFinale();

  leaving.classList.add('flipped');         /* fa girare il foglio */
  arriving.classList.remove('waiting');     /* toglie l'ombra al foglio sotto */

  /* A giro finito nasconde il foglio girato e sblocca i pulsanti */
  setTimeout(function () {
    leaving.classList.add('gone');
    current = current + 1;
    busy = false;
  }, TURN_MS);
}


/* ============================================================
   7. INDIETRO: torna alla pagina precedente
   ============================================================ */
function goPrev() {

  /* Se sta già girando o siamo alla prima pagina, non fa nulla */
  if (busy || current === 0) return;

  busy = true;

  var returning = sheets[current - 1];   /* foglio che torna sopra */
  var leaving = sheets[current];         /* foglio che va sotto */

  /* Se si lascia la pagina 4, ferma l'attesa delle foglie */
  if (leaving === finale) clearTimeout(revealTimer);

  returning.classList.remove('gone');    /* lo rende di nuovo visibile */
  leaving.classList.add('waiting');      /* il foglio attuale va in ombra */

  void returning.offsetWidth;            /* trucco tecnico: obbliga il browser
                                            ad aggiornare prima di animare */

  returning.classList.remove('flipped'); /* fa rigirare il foglio indietro */

  setTimeout(function () {
    if (leaving === finale) stopFinale();   /* azzera le foglie per la prossima volta */
    current = current - 1;
    busy = false;
  }, TURN_MS);
}


/* ============================================================
   8. COLLEGAMENTO DEI PULSANTI
   Tutti i pulsanti .next chiamano goNext,
   tutti i pulsanti .prev chiamano goPrev.
   ============================================================ */
document.querySelectorAll('.next').forEach(function (button) {
  button.addEventListener('click', goNext);
});

document.querySelectorAll('.prev').forEach(function (button) {
  button.addEventListener('click', goPrev);
});
