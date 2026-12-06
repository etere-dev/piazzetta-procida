/* Piazzetta in via G. da Procida: il poco che la pagina fa da sola.
   Senza script il contenuto resta tutto visibile: i titoli hanno una misura
   di riserva in CSS, i tre confronti compaiono uno sotto l'altro. */
(() => {
  'use strict';

  // Ogni riga del titolo riempie la sua colonna, come un carattere di legno composto a mano.
  const adatta = () => {
    document.querySelectorAll('[data-fit]').forEach((riga) => {
      riga.style.fontSize = '100px';
      const larghezza = riga.getBoundingClientRect().width;
      riga.style.fontSize = larghezza > 0 ? `${(10000 / larghezza).toFixed(3)}cqi` : '';
    });
  };
  // Si misura col carattere vero: prima che arrivi, la riserva in CSS tiene la riga nella colonna.
  if (document.fonts && document.fonts.load) {
    document.fonts.load('400 100px "Six Caps"').then(adatta, adatta);
    document.fonts.addEventListener('loadingdone', adatta);
  } else adatta();

  // Schede dei tre punti di vista: clic, frecce, Home e Fine.
  document.querySelectorAll('[data-schede]').forEach((gruppo) => {
    const tasti = Array.from(gruppo.querySelectorAll('[role="tab"]'));
    const pannelli = tasti.map((tasto) => document.getElementById(tasto.getAttribute('aria-controls')));
    const scegli = (indice, fuoco) => {
      tasti.forEach((tasto, j) => {
        const attivo = j === indice;
        tasto.setAttribute('aria-selected', String(attivo));
        tasto.tabIndex = attivo ? 0 : -1;
        if (pannelli[j]) pannelli[j].hidden = !attivo;
      });
      if (fuoco) tasti[indice].focus();
    };
    tasti.forEach((tasto, i) => {
      tasto.addEventListener('click', () => scegli(i, false));
      tasto.addEventListener('keydown', (ev) => {
        const salti = { ArrowRight: 1, ArrowLeft: -1 };
        let prossimo = null;
        if (ev.key in salti) prossimo = (i + salti[ev.key] + tasti.length) % tasti.length;
        else if (ev.key === 'Home') prossimo = 0;
        else if (ev.key === 'End') prossimo = tasti.length - 1;
        if (prossimo === null) return;
        ev.preventDefault();
        scegli(prossimo, true);
      });
    });
    const iniziale = tasti.findIndex((tasto) => tasto.getAttribute('aria-selected') === 'true');
    scegli(Math.max(0, iniziale), false);
  });

  // Confronto prima e dopo: trascinamento con mouse o dito, frecce da tastiera.
  document.querySelectorAll('[data-confronto]').forEach((riquadro) => {
    const cursore = riquadro.querySelector('input[type="range"]');
    if (!cursore) return;
    const metti = (valore) => {
      const p = Math.min(100, Math.max(0, valore));
      riquadro.style.setProperty('--pos', `${p}%`);
      cursore.value = String(Math.round(p));
      cursore.setAttribute('aria-valuetext', `${Math.round(p)} per cento oggi, ${100 - Math.round(p)} per cento con la piazzetta`);
    };
    const daPuntatore = (ev) => {
      const r = riquadro.getBoundingClientRect();
      if (r.width > 0) metti(((ev.clientX - r.left) / r.width) * 100);
    };
    cursore.addEventListener('input', () => metti(Number(cursore.value)));
    riquadro.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      ev.preventDefault(); // senza, il mousedown che segue toglie il fuoco al cursore
      riquadro.setPointerCapture(ev.pointerId);
      riquadro.dataset.trascina = '';
      daPuntatore(ev);
      cursore.focus({ preventScroll: true });
    });
    riquadro.addEventListener('pointermove', (ev) => {
      if ('trascina' in riquadro.dataset) daPuntatore(ev);
    });
    const lascia = () => { delete riquadro.dataset.trascina; };
    riquadro.addEventListener('pointerup', lascia);
    riquadro.addEventListener('pointercancel', lascia);
    metti(Number(cursore.value));
  });
})();
