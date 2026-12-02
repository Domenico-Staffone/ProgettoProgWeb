// Card: riquadro cliccabile con copertina, titolo e sottotitolo, usato negli scaffali
// (album, playlist, artisti, generi). È un <article> perché è un contenuto che ha
// senso anche preso da solo.

import Link from 'next/link';
import Copertina from './Copertina.js';
import styles from './Card.module.css';

// Le proprietà arrivano già pronte dalle funzioni di lib/card.js
export default function Card({ href, titolo, sottotitolo, id, colore, rotonda = false }) {
  return (
    <article className={styles.card}>
      {/* copertina e titolo sono dentro il link: si può cliccare su entrambi */}
      <Link href={href} className={styles.link}>
        <Copertina testo={titolo} id={id} colore={colore} rotonda={rotonda} />
        <h3 className={styles.titolo}>{titolo}</h3>
      </Link>
      {/* && : il sottotitolo si mostra solo se c'è */}
      {sottotitolo && <p className={styles.sottotitolo}>{sottotitolo}</p>}
    </article>
  );
}
