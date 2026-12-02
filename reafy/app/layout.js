// Layout radice di Reafy: è il "guscio" HTML comune a tutte le pagine.
// Next.js lo applica in automatico a ogni pagina della cartella app/.
// Più avanti qui metteremo le parti che restano sempre visibili (barra laterale e player),
// così cambiando pagina cambia solo la parte centrale, come nel web player di Spotify.

// Foglio di stile globale: vale per tutta l'applicazione
import './globals.css';

// Metadati: Next.js li inserisce nel <head> della pagina (titolo della scheda del browser e descrizione)
export const metadata = {
  title: 'Reafy',
  description: 'Web app di streaming musicale ispirata a Spotify – progetto di Programmazione per il Web',
};

// "children" è la pagina che si sta visitando (ad esempio app/page.js per l'indirizzo /)
export default function RootLayout({ children }) {
  return (
    // lang="it": la pagina è in italiano (utile per i lettori di schermo e i motori di ricerca)
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
