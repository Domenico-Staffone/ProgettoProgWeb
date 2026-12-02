// Home page provvisoria (indirizzo /).
// Per ora serve solo a controllare che il progetto parta e che il database risponda;
// la vera home, con gli scaffali di album e playlist, arriverà nelle tappe successive.

// "@/" indica la cartella principale del progetto (vedi jsconfig.json)
import db from '@/lib/db.js';
// CSS Module: le classi di page.module.css valgono solo per questa pagina
import styles from './page.module.css';

// La pagina mostra dati del database che cambiano nel tempo, quindi Next.js deve
// generarla a ogni richiesta (senza questa riga, "npm run build" la creerebbe una volta sola)
export const dynamic = 'force-dynamic';

// Questo è un Server Component: la funzione gira sul server, non nel browser,
// quindi può leggere direttamente dal database
export default function Home() {
  // Una sola query che restituisce una riga con quattro valori:
  // la versione di SQLite e quanti artisti, album e brani attivi ci sono nel catalogo
  const stato = db
    .prepare(
      `SELECT sqlite_version() AS versione,
              (SELECT COUNT(*) FROM artista WHERE attivo = 1) AS artisti,
              (SELECT COUNT(*) FROM album   WHERE attivo = 1) AS album,
              (SELECT COUNT(*) FROM brano   WHERE attivo = 1) AS brani`
    )
    .get(); // .get() restituisce la prima (e qui unica) riga come oggetto JavaScript

  return (
    <main className={styles.contenitore}>
      <h1 className={styles.titolo}>Reafy</h1>
      <p className={styles.sottotitolo}>Streaming musicale con Next.js, React e SQLite</p>

      {/* Riquadro con lo stato del database */}
      <section className={styles.riquadro} aria-label="Stato del database">
        <h2>Database collegato</h2>
        <p>SQLite {stato.versione}</p>
        <ul>
          <li>Artisti: {stato.artisti}</li>
          <li>Album: {stato.album}</li>
          <li>Brani: {stato.brani}</li>
        </ul>
      </section>
    </main>
  );
}
