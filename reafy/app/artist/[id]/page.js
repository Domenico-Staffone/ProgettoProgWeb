// Pagina di un artista (es. /artist/5), vista di dettaglio (VD) come in Spotify:
// intestazione con foto tonda e follower, brani popolari, discografia e biografia.

import { notFound } from 'next/navigation';
import EntityHeader from '@/components/EntityHeader.js';
import TrackList from '@/components/TrackList.js';
import Scaffale from '@/components/Scaffale.js';
import { trovaArtista, braniPopolariArtista, albumDellArtista } from '@/lib/catalogo.js';
import { cardAlbum } from '@/lib/card.js';
import { numero } from '@/lib/formato.js';

export default async function PaginaArtista({ params }) {
  const { id } = await params;
  const artista = trovaArtista(id);
  if (!artista) notFound();

  const popolari = braniPopolariArtista(id, 5);
  const discografia = albumDellArtista(id);

  return (
    <>
      <EntityHeader
        tipo={artista.verificato ? 'Artista verificato' : 'Artista'}
        titolo={artista.nome}
        id={artista.id}
        rotonda
      >
        {numero(artista.follower)} follower
      </EntityHeader>

      <section>
        <h2>Popolari</h2>
        <TrackList brani={popolari} titolo={`Brani più ascoltati di ${artista.nome}`} />
      </section>

      <Scaffale titolo="Discografia" elementi={discografia.map(cardAlbum)} />

      {/* la biografia si mostra solo se l'artista l'ha scritta */}
      {artista.biografia && (
        <section>
          <h2>Biografia</h2>
          <p>{artista.biografia}</p>
        </section>
      )}
    </>
  );
}
