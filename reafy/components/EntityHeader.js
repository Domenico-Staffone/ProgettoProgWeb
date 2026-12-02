// Intestazione delle pagine di dettaglio (album, artista, playlist, brano, genere).
// È l'"hero" della pagina: un <header> con sfondo sfumato nel colore della copertina,
// la copertina grande, il tipo di contenuto, il titolo e una riga di dettagli.

import Copertina, { coloreCopertina } from './Copertina.js';
import styles from './EntityHeader.module.css';

// Proprietà:
//   tipo         es. "Album", "Playlist", "Artista"
//   titolo       il titolo principale della pagina (diventa l'<h1>)
//   descrizione  testo facoltativo sotto il titolo (es. la descrizione di una playlist)
//   id, colore, rotonda  passati alla Copertina
//   children     la riga di dettagli, scritta dalla pagina (può contenere link)
export default function EntityHeader({ tipo, titolo, descrizione, id, colore, rotonda = false, children }) {
  return (
    <header
      className={styles.hero}
      // variabile CSS usata dalla sfumatura di sfondo, nello stesso colore della copertina
      // (vedi EntityHeader.module.css)
      style={{ '--colore-hero': coloreCopertina(id, colore) }}
      data-testid="entity-header"
    >
      <Copertina className={styles.copertina} testo={titolo} id={id} colore={colore} rotonda={rotonda} />

      {/* <hgroup>: raggruppa il titolo con il testo che lo accompagna (qui il tipo di contenuto) */}
      <hgroup className={styles.titoli}>
        <p className={styles.tipo}>{tipo}</p>
        <h1 className={styles.titolo}>{titolo}</h1>
      </hgroup>

      {descrizione && <p className={styles.descrizione}>{descrizione}</p>}
      <p className={styles.dettagli}>{children}</p>
    </header>
  );
}
