// Pagina di un genere (es. /genre/3): intestazione nel colore del genere
// e l'elenco dei suoi album (vista elenco, VE).
//
// La cartella si chiama [id]: le parentesi quadre indicano un pezzo variabile dell'indirizzo,
// che Next.js passa alla pagina dentro "params".

import { notFound } from 'next/navigation';
import EntityHeader from '@/components/EntityHeader.js';
import Scaffale from '@/components/Scaffale.js';
import { trovaGenere, albumDelGenere } from '@/lib/catalogo.js';
import { cardAlbum } from '@/lib/card.js';
import { quanti } from '@/lib/formato.js';

// In Next.js 16 params è una Promise: va attesa con await, quindi la funzione è async.
// Per /genre/3 si ottiene { id: '3' }.
export default async function PaginaGenere({ params }) {
  const { id } = await params;
  const genere = trovaGenere(id);

  // genere inesistente o disattivato: notFound() mostra la pagina 404 (app/not-found.js)
  if (!genere) notFound();

  const album = albumDelGenere(id);

  return (
    <>
      <EntityHeader tipo="Genere" titolo={genere.nome} id={genere.id} colore={genere.colore}>
        {quanti(album.length, 'album', 'album')}
      </EntityHeader>
      <Scaffale titolo="Album" elementi={album.map(cardAlbum)} />
    </>
  );
}
