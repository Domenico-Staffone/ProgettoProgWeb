// Home page (indirizzo /): un'intestazione di benvenuto e gli "scaffali" di playlist,
// album, artisti e generi, come la home di Spotify.
//
// È un Server Component: legge i dati dal database sul server e manda al browser
// l'HTML già pronto.

import Scaffale from '@/components/Scaffale.js';
import {
  playlistEditoriali,
  albumPiuAscoltati,
  nuoveUscite,
  artistiPopolari,
  generiAttivi,
} from '@/lib/catalogo.js';
import { cardAlbum, cardArtista, cardPlaylist, cardGenere } from '@/lib/card.js';
import styles from './page.module.css';

// Quante card mostrare in ogni scaffale
const PER_SCAFFALE = 12;

export default function Home() {
  return (
    // <>...</> (Fragment): raggruppa gli elementi senza aggiungere un tag in più alla pagina
    <>
      {/* Hero della home: titolo grande e una frase di presentazione */}
      <header className={styles.hero}>
        <h1 className={styles.titolo}>Ascolta, scopri, organizza.</h1>
        <p className={styles.sottotitolo}>
          Le playlist della redazione, gli album più ascoltati e le ultime uscite degli artisti di Reafy.
        </p>
      </header>

      {/* .map() trasforma ogni riga del database nelle proprietà di una card */}
      <Scaffale titolo="Playlist in evidenza" elementi={playlistEditoriali(PER_SCAFFALE).map(cardPlaylist)} />
      <Scaffale titolo="Album più ascoltati" elementi={albumPiuAscoltati(PER_SCAFFALE).map(cardAlbum)} />
      <Scaffale titolo="Nuove uscite" elementi={nuoveUscite(PER_SCAFFALE).map(cardAlbum)} />
      <Scaffale titolo="Artisti popolari" elementi={artistiPopolari(PER_SCAFFALE).map(cardArtista)} />
      <Scaffale titolo="Sfoglia i generi" elementi={generiAttivi().map(cardGenere)} />
    </>
  );
}
