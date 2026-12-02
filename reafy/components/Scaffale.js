// Scaffale: una sezione con un titolo e una griglia di card, come le righe della home
// di Spotify ("Nuove uscite", "Artisti popolari"...).

import Card from './Card.js';
import styles from './Scaffale.module.css';

// elementi: array di oggetti con le proprietà di una Card (preparati con lib/card.js)
export default function Scaffale({ titolo, elementi }) {
  return (
    <section>
      <h2>{titolo}</h2>
      {/* se l'elenco è vuoto mostriamo un messaggio, altrimenti la griglia di card */}
      {elementi.length === 0 ? (
        <p className={styles.vuoto}>Ancora nessun contenuto.</p>
      ) : (
        <ul className={styles.griglia}>
          {elementi.map((elemento) => (
            <li key={elemento.href}>
              {/* {...elemento} passa alla Card tutte le proprietà dell'oggetto */}
              <Card {...elemento} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
