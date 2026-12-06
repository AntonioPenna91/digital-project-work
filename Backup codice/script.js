/*
  ============================================================
  SCRIPT.JS  =  IL COMPORTAMENTO DEI PULSANTI
  ============================================================
  Qui c'è il codice che fa girare le pagine quando premi
  "Scorri" e "Indietro", e che apre il sito alla fine.

  COSE CHE PUOI CAMBIARE:
    1. SITE_URL        -> l'indirizzo del tuo sito (OBBLIGATORIO)
    2. OPEN_IN_NEW_TAB -> apre il sito in una nuova scheda oppure no

  Il resto del file NON va modificato.
  ============================================================
*/


/* ============================================================
   1. IMPOSTAZIONI (le uniche da cambiare)
   ============================================================ */

/* >>> SCRIVI QUI L'INDIRIZZO DEL TUO SITO, tra le virgolette <<<
   Esempio: "https://tuonome.github.io/nome-sito/"
   Finché resta vuoto, l'ultimo pulsante Scorri non fa nulla. */
var SITE_URL = "https://antoniopenna91.github.io/pw-feudi-sostenibilita/";

/* false = il sito sostituisce la pagina della tesi
   true  = il sito si apre in una nuova scheda */
var OPEN_IN_NEW_TAB = false;


/* ============================================================
   2. PREPARAZIONE
   ============================================================ */

/* Elenco di tutti i fogli, nell'ordine in cui compaiono nel file HTML */
var sheets = Array.prototype.slice.call(document.querySelectorAll('.sheet'));

/* Pagina attuale: 0 = pagina 1, 1 = pagina 2, 2 = pagina 3 */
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


/* ============================================================
   3. SCORRI: va alla pagina successiva (o apre il sito)
   ============================================================ */
function goNext() {

  /* Se sta già girando una pagina, non fa nulla */
  if (busy) return;

  /* Siamo sull'ultima pagina: apre il sito del progetto */
  if (current === sheets.length - 1) {
    if (!SITE_URL) return;          /* indirizzo non ancora inserito */
    if (OPEN_IN_NEW_TAB) {
      window.open(SITE_URL, '_blank', 'noopener');   /* nuova scheda */
    } else {
      window.location.href = SITE_URL;               /* stessa scheda */
    }
    return;
  }

  busy = true;

  var leaving = sheets[current];        /* foglio che se ne va */
  var arriving = sheets[current + 1];   /* foglio che appare sotto */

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
   4. INDIETRO: torna alla pagina precedente
   ============================================================ */
function goPrev() {

  /* Se sta già girando o siamo alla prima pagina, non fa nulla */
  if (busy || current === 0) return;

  busy = true;

  var returning = sheets[current - 1];   /* foglio che torna sopra */
  var leaving = sheets[current];         /* foglio che va sotto */

  returning.classList.remove('gone');    /* lo rende di nuovo visibile */
  leaving.classList.add('waiting');      /* il foglio attuale va in ombra */

  void returning.offsetWidth;            /* trucco tecnico: obbliga il browser
                                            ad aggiornare prima di animare */

  returning.classList.remove('flipped'); /* fa rigirare il foglio indietro */

  setTimeout(function () {
    current = current - 1;
    busy = false;
  }, TURN_MS);
}


/* ============================================================
   5. COLLEGAMENTO DEI PULSANTI
   Tutti i pulsanti .next chiamano goNext,
   tutti i pulsanti .prev chiamano goPrev.
   ============================================================ */
document.querySelectorAll('.next').forEach(function (button) {
  button.addEventListener('click', goNext);
});

document.querySelectorAll('.prev').forEach(function (button) {
  button.addEventListener('click', goPrev);
});
