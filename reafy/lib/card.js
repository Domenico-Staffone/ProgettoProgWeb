// Trasformano una riga del database nelle proprietà del componente Card
// (indirizzo, titolo, sottotitolo, colore...). Servono in più pagine: home, genere, artista.

import { anno } from './formato.js';

export function cardAlbum(album) {
  return {
    href: `/album/${album.id}`,
    titolo: album.titolo,
    sottotitolo: `${anno(album.data_uscita)} · ${album.artista_nome}`,
    id: album.id,
    colore: album.colore, // colore del genere dell'album
  };
}

export function cardArtista(artista) {
  return {
    href: `/artist/${artista.id}`,
    titolo: artista.nome,
    sottotitolo: 'Artista',
    id: artista.id,
    rotonda: true, // come in Spotify, la foto degli artisti è tonda
  };
}

export function cardPlaylist(playlist) {
  return {
    href: `/playlist/${playlist.id}`,
    titolo: playlist.nome,
    sottotitolo: playlist.descrizione,
    id: playlist.id,
  };
}

export function cardGenere(genere) {
  return {
    href: `/genre/${genere.id}`,
    titolo: genere.nome,
    id: genere.id,
    colore: genere.colore,
  };
}
