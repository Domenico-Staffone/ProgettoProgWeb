// Barra del player, sempre visibile in basso (come la "now-playing-bar" di Spotify).
// Per ora è un segnaposto: nella tappa 8 diventerà il player vero, con i comandi di riproduzione.
//
// È un <aside> perché è un contenuto collegato alla pagina ma separato da quello principale;
// data-testid è un nome stabile che useremo nei test automatici (come fa Spotify).

import styles from './PlayerBar.module.css';

export default function PlayerBar() {
  return (
    <aside className={styles.player} aria-label="Player" data-testid="now-playing-bar">
      <p className={styles.messaggio}>Nessun brano in riproduzione</p>
    </aside>
  );
}
