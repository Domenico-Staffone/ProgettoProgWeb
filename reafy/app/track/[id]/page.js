// Pagina di un brano (es. /track/40), vista di dettaglio (VD): i dati del brano
// e, sotto, gli altri brani dello stesso album.

import Link from 'next/link';
import { notFound } from 'next/navigation';
import EntityHeader from '@/components/EntityHeader.js';
import TrackList from '@/components/TrackList.js';
import { trovaBrano, braniDellAlbum } from '@/lib/catalogo.js';
import { anno, durata, numero } from '@/lib/formato.js';

export default async function PaginaBrano({ params }) {
  const { id } = await params;
  const brano = trovaBrano(id);
  if (!brano) notFound();

  const braniAlbum = braniDellAlbum(brano.album_id);

  return (
    <>
      {/* la copertina è quella dell'album: stesso id e stesso colore */}
      <EntityHeader tipo="Brano" titolo={brano.titolo} id={brano.album_id} colore={brano.colore}>
        {brano.esplicito === 1 && <abbr title="Contenuto esplicito">E</abbr>}
        {brano.esplicito === 1 && ' · '}
        <Link href={`/artist/${brano.artista_id}`}>{brano.artista_nome}</Link>
        {' · '}
        <Link href={`/album/${brano.album_id}`}>{brano.album_titolo}</Link>
        {' · '}
        <time dateTime={String(anno(brano.data_uscita))}>{anno(brano.data_uscita)}</time>
        {' · '}
        <time dateTime={`PT${brano.durata_sec}S`}>{durata(brano.durata_sec)}</time>
        {' · '}
        {numero(brano.n_ascolti)} ascolti
      </EntityHeader>

      <section>
        <h2>Dall&apos;album {brano.album_titolo}</h2>
        <TrackList brani={braniAlbum} titolo={`Brani di ${brano.album_titolo}`} mostraAlbum={false} />
      </section>
    </>
  );
}
