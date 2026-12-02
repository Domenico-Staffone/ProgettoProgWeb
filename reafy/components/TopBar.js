// Barra superiore, presente in tutte le pagine.
// Per ora contiene solo il logo; nelle prossime tappe ospiterà il campo di ricerca
// (tappa 6) e il pulsante per accedere (tappa 9).

// Link di Next.js: cambia pagina senza ricaricarla tutta, come il web player di Spotify
import Link from 'next/link';
import styles from './TopBar.module.css';

export default function TopBar() {
  return (
    <header className={styles.barra}>
      <Link href="/" className={styles.logo}>
        Reafy
      </Link>
    </header>
  );
}
