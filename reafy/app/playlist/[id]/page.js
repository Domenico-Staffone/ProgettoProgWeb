// Pagina di una playlist (es. /playlist/4), vista master-detail (VMD):
// intestazione con nome, descrizione e proprietario, poi i brani nell'ordine della playlist.
//
// Per ora sono visibili solo le playlist pubbliche e attive; il proprietario potrà vedere
// anche le sue playlist private quando ci sarà il login (tappa 9).

import { notFound } from 'next/navigation';
import EntityHeader from '@/components/EntityHeader.js';
import TrackList from '@/components/TrackList.js';
import { trovaPlaylist, braniDellaPlaylist } from '@/lib/catalogo.js';
import { durataTotale, numero, quanti } from '@/lib/formato.js';

export default async function PaginaPlaylist({ params }) {
  const { id } = await params;
  const playlist = trovaPlaylist(id);
  if (!playlist) notFound();

  const brani = braniDellaPlaylist(id);
  const durataPlaylist = brani.reduce((somma, brano) => somma + brano.durata_sec, 0);

  return (
    <>
      <EntityHeader
        tipo={playlist.editoriale ? 'Playlist editoriale' : 'Playlist'}
        titolo={playlist.nome}
        descrizione={playlist.descrizione}
        id={playlist.id}
      >
        {/* le playlist editoriali sono della redazione, le altre dell'utente che le ha create */}
        {playlist.editoriale ? 'Reafy' : playlist.proprietario_nome}
        {' · '}
        {numero(playlist.follower)} follower
        {' · '}
        {quanti(brani.length, 'brano', 'brani')}, {durataTotale(durataPlaylist)}
      </EntityHeader>

      <TrackList brani={brani} titolo={`Brani della playlist ${playlist.nome}`} />
    </>
  );
}
