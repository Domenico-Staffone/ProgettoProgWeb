// Barra laterale sinistra: la navigazione principale, con la home e l'elenco dei generi.
// Nella tappa 11 ospiterà anche "La tua libreria" (playlist, brani piaciuti, artisti seguiti).
//
// È un Server Component: legge i generi direttamente dal database, sul server.

import Link from 'next/link';
import { generiAttivi } from '@/lib/catalogo.js';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const generi = generiAttivi();

  return (
    // aria-label: dà un nome alla navigazione, utile ai lettori di schermo
    <nav className={styles.barra} aria-label="Principale">
      <ul className={styles.elenco}>
        <li>
          <Link href="/" className={styles.voce}>
            Home
          </Link>
        </li>
      </ul>

      <h2 className={styles.titolo}>Generi</h2>
      <ul className={styles.elenco}>
        {generi.map((genere) => (
          // key: React la usa per riconoscere ogni elemento di un elenco
          <li key={genere.id}>
            <Link href={`/genre/${genere.id}`} className={styles.voce}>
              {/* pallino nel colore del genere: solo decorativo, quindi nascosto ai lettori di schermo */}
              <span className={styles.pallino} style={{ backgroundColor: genere.colore }} aria-hidden="true" />
              {genere.nome}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
