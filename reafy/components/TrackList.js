// Elenco dei brani (tracklist) come vera tabella HTML: ogni riga è un brano, le colonne sono
// numero, titolo, album e durata. Spotify costruisce la tracklist con dei <div> e role="grid";
// una <table> ha già lo stesso significato per i lettori di schermo, senza attributi ARIA in più.

import Link from 'next/link';
import { durata } from '@/lib/formato.js';
import styles from './TrackList.module.css';

// Proprietà:
//   brani        righe prodotte dalle query di lib/catalogo.js
//   titolo       didascalia della tabella (letta dai lettori di schermo, nascosta a video)
//   mostraAlbum  false nella pagina di un album, dove la colonna sarebbe sempre uguale
export default function TrackList({ brani, titolo, mostraAlbum = true }) {
  if (brani.length === 0) {
    return <p className={styles.vuoto}>Nessun brano.</p>;
  }

  return (
    <table className={styles.tabella} data-testid="track-list">
      <caption className="solo-lettori-schermo">{titolo}</caption>
      <thead>
        <tr>
          {/* scope="col": l'intestazione vale per tutta la colonna */}
          <th scope="col" className={styles.numero}>#</th>
          <th scope="col">Titolo</th>
          {mostraAlbum && <th scope="col" className={styles.album}>Album</th>}
          <th scope="col" className={styles.durata}>Durata</th>
        </tr>
      </thead>
      <tbody>
        {brani.map((brano, indice) => (
          <tr key={brano.id}>
            {/* numero della traccia nell'album se c'è, altrimenti la posizione nell'elenco */}
            <td className={styles.numero}>{brano.numero ?? indice + 1}</td>
            <td>
              <Link href={`/track/${brano.id}`} className={styles.titolo}>
                {brano.titolo}
              </Link>
              <span className={styles.artista}>
                {/* <abbr>: abbreviazione, il title spiega la "E" al passaggio del mouse */}
                {brano.esplicito === 1 && (
                  <abbr title="Contenuto esplicito" className={styles.esplicito}>E</abbr>
                )}
                <Link href={`/artist/${brano.artista_id}`}>{brano.artista_nome}</Link>
              </span>
            </td>
            {mostraAlbum && (
              <td className={styles.album}>
                <Link href={`/album/${brano.album_id}`}>{brano.album_titolo}</Link>
              </td>
            )}
            <td className={styles.durata}>
              {/* <time> con la durata in formato standard ISO 8601 (PT205S = 205 secondi) */}
              <time dateTime={`PT${brano.durata_sec}S`}>{durata(brano.durata_sec)}</time>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
