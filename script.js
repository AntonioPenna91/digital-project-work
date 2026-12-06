/*
  ============================================================
  SCRIPT.JS  =  IL COMPORTAMENTO DELLA TESI
  ============================================================
  Qui c'è il codice che:
    - fa girare le pagine con "Scorri" e "Indietro"
    - collega i due pulsanti finali (sito e tesi)
    - crea e fa muovere le foglie della pagina 4

  COSE CHE PUOI CAMBIARE (sezione 1):
    1. SITE_URL     -> l'indirizzo del sito del progetto
    2. PDF_URL      -> il percorso del PDF della tesi
    3. REVEAL_DELAY -> dopo quanto le foglie iniziano a cadere
    4. COVER_COLS / COVER_ROWS / AMBIENT_COUNT / STAY_COUNT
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
   prima che le foglie inizino a cadere (1800 = 1,8 secondi).
   Più alto = le foglie coprono la pagina più a lungo. */
var REVEAL_DELAY = 1800;

/* Numero di foglie.
   COVER_COLS x COVER_ROWS = foglie che coprono la pagina all'inizio
   e poi cadono (5 x 11 = 55).
   AMBIENT_COUNT = foglie che continuano a cadere dopo.
   STAY_COUNT    = foglie che restano ferme in basso.
   Se il telefono è lento, abbassa questi numeri. */
var COVER_COLS = 5;
var COVER_ROWS = 11;
var AMBIENT_COUNT = 12;
var STAY_COUNT = 8;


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
   3. LE FOGLIE
   Ogni foglia è un disegno (forma + colore) con valori casuali:
   posizione, grandezza, velocità e rotazione.
   ============================================================ */

/* Le forme delle foglie (disegnate in un quadrato 100 x 100):
   "d" è il contorno, "vein" sono le nervature.
   Per aggiungere una forma, copia una riga e cambia i numeri. */
var LEAF_SHAPES = [
  { /* foglia di vite */
    d: "M50 94 C49 82 47 77 39 73 C28 75 14 71 9 58 C16 54 12 45 8 37 C20 39 27 31 25 19 C35 25 43 21 50 6 C57 21 65 25 75 19 C73 31 80 39 92 37 C88 45 84 54 91 58 C86 71 72 75 61 73 C53 77 51 82 50 94 Z",
    vein: "M50 98 L50 22 M50 70 L22 52 M50 70 L78 52 M50 52 L30 30 M50 52 L70 30"
  },
  { /* acero */
    d: "M50 98 L50 82 L30 72 L8 76 L20 56 L4 42 L28 40 L22 16 L42 28 L50 4 L58 28 L78 16 L72 40 L96 42 L80 56 L92 76 L70 72 L50 82 Z",
    vein: "M50 98 L50 10 M50 80 L16 72 M50 80 L84 72 M50 58 L14 46 M50 58 L86 46 M50 38 L26 20 M50 38 L74 20"
  },
  { /* quercia */
    d: "M50 98 L50 84 C40 86 30 80 34 72 C22 72 16 62 26 55 C14 50 16 38 28 37 C22 28 28 17 40 20 C42 9 58 9 60 20 C72 17 78 28 72 37 C84 38 86 50 74 55 C84 62 78 72 66 72 C70 80 60 86 50 84 Z",
    vein: "M50 98 L50 14 M50 76 L30 64 M50 76 L70 64 M50 56 L24 44 M50 56 L76 44 M50 36 L36 26 M50 36 L64 26"
  },
  { /* castagno */
    d: "M50 98 L50 90 L40 86 L45 78 L32 72 L40 64 L27 57 L38 50 L28 41 L40 37 L33 27 L45 25 L43 13 L50 5 L57 13 L55 25 L67 27 L60 37 L72 41 L62 50 L73 57 L60 64 L68 72 L55 78 L60 86 L50 90 Z",
    vein: "M50 98 L50 10 M50 80 L36 70 M50 80 L64 70 M50 62 L32 52 M50 62 L68 52 M50 44 L36 34 M50 44 L64 34"
  },
  { /* foglia ovale */
    d: "M50 4 C86 28 86 72 50 94 C14 72 14 28 50 4 Z",
    vein: "M50 98 L50 12 M50 72 L30 58 M50 72 L70 58 M50 52 L28 38 M50 52 L72 38"
  }
];

/* I colori dell'autunno: ruggine, ocra, oro, bordeaux, rosso, oliva, marrone, arancio */
var LEAF_COLORS = ["#b5471f", "#c8892a", "#d9a53a", "#8b2a42",
                   "#a3322a", "#7d8236", "#7a4a25", "#cf6a24"];

/* Numero casuale tra a e b */
function rand(a, b) {
  return a + Math.random() * (b - a);
}

/* Sceglie un elemento a caso da un elenco */
function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/* Imposta le variabili CSS di una foglia (le legge style.css) */
function setVars(el, vars) {
  for (var name in vars) {
    el.style.setProperty('--' + name, vars[name]);
  }
}

/* Crea una foglia: "kind" dice che tipo è
   (leaf-cover, leaf-cover stay oppure leaf-amb) */
function makeLeaf(kind) {
  var shape = pick(LEAF_SHAPES);
  var color = pick(LEAF_COLORS);
  var el = document.createElement('div');
  el.className = 'leaf ' + kind;
  el.innerHTML =
    '<svg class="leaf-svg" viewBox="0 0 100 100">' +
      '<path d="' + shape.d + '" fill="' + color + '" stroke="rgba(40,15,10,.22)" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="' + shape.vein + '" fill="none" stroke="rgba(40,15,10,.3)" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>';
  return el;
}

/* Costruisce tutte le foglie e le mette nello strato della pagina 4 */
function buildLeaves() {
  if (!leafField) return;
  var frag = document.createDocumentFragment();
  var r, c, i, leaf;

  /* a) Foglie del "coperchio": una griglia con un po' di casualità,
        così coprono tutta la pagina. All'inizio stanno ferme,
        poi cadono. */
  for (r = 0; r < COVER_ROWS; r++) {
    for (c = 0; c < COVER_COLS; c++) {
      leaf = makeLeaf('leaf-cover');
      leaf.style.left = (c * (100 / COVER_COLS) + rand(-10, 6)).toFixed(1) + '%';
      leaf.style.top  = (r * (100 / COVER_ROWS) + rand(-6, 4)).toFixed(1) + '%';
      setVars(leaf, {
        s: rand(24, 36).toFixed(1),       /* grandezza */
        r: rand(-180, 180).toFixed(0),    /* rotazione iniziale */
        dx: rand(-14, 14).toFixed(1),     /* spostamento laterale nella caduta */
        spin: rand(-320, 320).toFixed(0), /* giri durante la caduta */
        d: rand(0, 1.8).toFixed(2) + 's', /* quando inizia a cadere */
        t: rand(2.6, 4.4).toFixed(2) + 's', /* quanto dura la caduta */
        sw: rand(2.5, 4.5).toFixed(2) + 's',
        amp: rand(6, 16).toFixed(0) + 'px',
        fl: rand(0.9, 1.8).toFixed(2) + 's'
      });
      frag.appendChild(leaf);
    }
  }

  /* b) Foglie "ambient": poche foglie che cadono di continuo,
        a ripetizione, anche dopo che la pagina si è scoperta. */
  for (i = 0; i < AMBIENT_COUNT; i++) {
    leaf = makeLeaf('leaf-amb');
    leaf.style.left = rand(-5, 95).toFixed(1) + '%';
    leaf.style.top = '0';
    setVars(leaf, {
      s: rand(10, 18).toFixed(1),
      r: rand(-180, 180).toFixed(0),
      dx: rand(-18, 18).toFixed(1),
      spin: rand(-400, 400).toFixed(0),
      d: (1 + rand(0, 9)).toFixed(2) + 's',
      t: rand(9, 16).toFixed(2) + 's',
      sw: rand(2.5, 4.5).toFixed(2) + 's',
      amp: rand(8, 18).toFixed(0) + 'px',
      fl: rand(1.1, 2).toFixed(2) + 's'
    });
    frag.appendChild(leaf);
  }

  /* c) Foglie "stay": restano ferme in basso, un po' tagliate dal bordo,
        come foglie rimaste sul foglio. Non coprono testo né pulsanti. */
  for (i = 0; i < STAY_COUNT; i++) {
    leaf = makeLeaf('leaf-cover stay');
    leaf.style.left = (i * (100 / STAY_COUNT) + rand(-4, 2)).toFixed(1) + '%';
    leaf.style.top = rand(90, 98).toFixed(1) + '%';
    setVars(leaf, {
      s: rand(22, 32).toFixed(1),
      r: rand(-180, 180).toFixed(0),
      sw: rand(3, 5).toFixed(2) + 's'
    });
    frag.appendChild(leaf);
  }

  leafField.appendChild(frag);
}

buildLeaves();


/* ============================================================
   4. FINALE: avvio e ripristino della pagina 4
   - "active"   = la pagina 4 è aperta: le foglie ondeggiano e
                  coprono frase e pulsanti
   - "revealed" = le foglie cadono e frase e pulsanti compaiono
   ============================================================ */
var revealTimer = null;

function startFinale() {
  if (!finale) return;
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
  finale.classList.remove('revealed');   /* così, tornando, l'effetto riparte */
}


/* ============================================================
   5. SCORRI: va alla pagina successiva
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
   6. INDIETRO: torna alla pagina precedente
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
   7. COLLEGAMENTO DEI PULSANTI
   Tutti i pulsanti .next chiamano goNext,
   tutti i pulsanti .prev chiamano goPrev.
   ============================================================ */
document.querySelectorAll('.next').forEach(function (button) {
  button.addEventListener('click', goNext);
});

document.querySelectorAll('.prev').forEach(function (button) {
  button.addEventListener('click', goPrev);
});
