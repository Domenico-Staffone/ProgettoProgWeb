// Copertina di album, playlist, artisti e generi.
// Nel database per ora non ci sono immagini (copertina_url è vuota), quindi mostriamo
// un riquadro colorato con l'iniziale del titolo. Quando gli artisti caricheranno le
// immagini vere (tappa 14), qui si aggiungerà un <img>.

import styles from './Copertina.module.css';

// Colori di riserva, usati quando non viene passato un colore preciso
const COLORI = ['#4B917D', '#8C1932', '#2D46B9', '#AF2896', '#E8115B', '#148A08', '#BA5D07', '#503750'];

// Colore della copertina: quello passato, oppure uno dei colori di riserva scelto in base all'id
// (?? = "se colore manca, usa l'altro valore"; % = resto della divisione, sempre tra 0 e 7).
// È esportata perché la usa anche EntityHeader, per sfumare lo sfondo nello stesso colore.
export function coloreCopertina(id = 0, colore) {
  return colore ?? COLORI[id % COLORI.length];
}

// Proprietà:
//   testo     titolo da cui prendere l'iniziale
//   id        sceglie uno dei colori di riserva (così lo stesso elemento ha sempre lo stesso colore)
//   colore    colore preciso, ad esempio quello del genere dell'album
//   rotonda   true per gli artisti, che come in Spotify hanno la foto tonda
//   className classe in più decisa da chi usa il componente (ad esempio per la dimensione)
export default function Copertina({ testo, id = 0, colore, rotonda = false, className = '' }) {
  return (
    <span
      className={`${styles.copertina} ${rotonda ? styles.rotonda : ''} ${className}`}
      style={{ backgroundColor: coloreCopertina(id, colore) }}
      // decorativa: il titolo è già scritto accanto, i lettori di schermo la saltano
      aria-hidden="true"
    >
      {testo.charAt(0)}
    </span>
  );
}
