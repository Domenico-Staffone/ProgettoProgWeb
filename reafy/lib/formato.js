// Funzioni per mostrare numeri, durate e date in italiano

// Nome da mostrare per ogni tipo di album (valori della colonna album.tipo)
export const TIPI_ALBUM = { album: 'Album', singolo: 'Singolo', ep: 'EP' };

// Durata di un brano: 205 secondi → "3:25" (minuti:secondi)
export function durata(secondi) {
  const minuti = Math.floor(secondi / 60);
  // padStart aggiunge uno zero davanti se serve: 5 secondi diventano "05"
  const resto = String(secondi % 60).padStart(2, '0');
  return `${minuti}:${resto}`;
}

// Durata complessiva di un album o di una playlist: 2530 secondi → "42 min", 4000 → "1 h 7 min"
export function durataTotale(secondi) {
  const ore = Math.floor(secondi / 3600);
  const minuti = Math.round((secondi % 3600) / 60);
  return ore > 0 ? `${ore} h ${minuti} min` : `${minuti} min`;
}

// Numero con il separatore delle migliaia all'italiana: 12345 → "12.345"
export function numero(n) {
  return n.toLocaleString('it-IT');
}

// Anno di una data salvata in millisecondi: 1700000000000 → 2023
export function anno(millisecondi) {
  return new Date(millisecondi).getFullYear();
}

// "1 brano", "12 brani": sceglie singolare o plurale in base al numero
export function quanti(n, singolare, plurale) {
  return `${n} ${n === 1 ? singolare : plurale}`;
}
