// Layout radice di Reafy: è il "guscio" HTML comune a tutte le pagine.
// Next.js lo applica in automatico a ogni pagina della cartella app/.
//
// Come nel web player di Spotify, la pagina è divisa in quattro aree (vedi layout.module.css):
// barra superiore, barra laterale, contenuto centrale e player. Cambiando pagina Next.js
// sostituisce solo il contenuto centrale ({children}): barra laterale e player restano al loro posto.

// Foglio di stile globale: vale per tutta l'applicazione
import './globals.css';
import styles from './layout.module.css';
import TopBar from '@/components/TopBar.js';
import Sidebar from '@/components/Sidebar.js';
import PlayerBar from '@/components/PlayerBar.js';

// Metadati: Next.js li inserisce nel <head> della pagina (titolo della scheda del browser e descrizione)
export const metadata = {
  title: 'Reafy',
  description: 'Web app di streaming musicale ispirata a Spotify – progetto di Programmazione per il Web',
};

// Tutte le pagine mostrano dati del database, che cambiano nel tempo: Next.js deve quindi
// generarle a ogni richiesta (senza questa riga, "npm run build" ne creerebbe alcune una volta sola)
export const dynamic = 'force-dynamic';

// "children" è la pagina che si sta visitando (ad esempio app/page.js per l'indirizzo /)
export default function RootLayout({ children }) {
  return (
    // lang="it": la pagina è in italiano (utile per i lettori di schermo e i motori di ricerca)
    <html lang="it">
      {/* il <body> stesso fa da griglia: non serve un contenitore in più */}
      <body className={styles.app}>
        <TopBar />
        <Sidebar />
        {/* <main>: il contenuto principale, diverso per ogni pagina */}
        <main>{children}</main>
        <PlayerBar />
      </body>
    </html>
  );
}
