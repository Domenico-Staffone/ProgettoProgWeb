// Pagina di un album (es. /album/12), vista master-detail (VMD) come in Spotify:
// il "master" è l'intestazione con i dati dell'album, il "detail" è l'elenco dei brani.

import Link from 'next/link';
import { notFound } from 'next/navigation';
import EntityHeader from '@/components/EntityHeader.js';
import TrackList from '@/components/TrackList.js';
import { trovaAlbum, braniDellAlbum } from '@/lib/catalogo.js';
import { TIPI_ALBUM, anno, durataTotale, quanti } from '@/lib/formato.js';

export default async function PaginaAlbum({ params }) {
  const { id } = await params;
  const album = trovaAlbum(id);
  if (!album) notFound();

  const brani = braniDellAlbum(id);
  // reduce somma le durate di tutti i brani, partendo da 0
  const durataAlbum = brani.reduce((somma, brano) => somma + brano.durata_sec, 0);

  return (
    <>
      <EntityHeader tipo={TIPI_ALBUM[album.tipo]} titolo={album.titolo} id={album.id} colore={album.colore}>
        <Link href={`/artist/${album.artista_id}`}>{album.artista_nome}</Link>
        {' · '}
        {/* <time>: indica che il numero è una data (qui solo l'anno) */}
        <time dateTime={String(anno(album.data_uscita))}>{anno(album.data_uscita)}</time>
        {' · '}
        {quanti(brani.length, 'brano', 'brani')}, {durataTotale(durataAlbum)}
        {' · '}
        <Link href={`/genre/${album.genere_id}`}>{album.genere_nome}</Link>
      </EntityHeader>

      <TrackList brani={brani} titolo={`Brani di ${album.titolo}`} mostraAlbum={false} />
    </>
  );
}
