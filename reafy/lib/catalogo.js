// Query del catalogo pubblico: generi, artisti, album, brani e playlist.
// Ogni funzione esegue una query SQL scritta a mano e restituisce le righe come oggetti
// JavaScript (.all() = tutte le righe in un array, .get() = solo la prima, o undefined se non c'è).
//
// Le pagine pubbliche mostrano solo ciò che è attivo: nelle query c'è sempre "attivo = 1"
// ("attiva = 1" per le playlist), che esclude gli elementi nascosti o ritirati
// (cancellazione logica).

import db from './db.js';

// ---------------------------------------------------------------------
// Pezzi di query usati da più funzioni, scritti una volta sola.
// Vengono inseriti nel testo delle query con ${...}: sono testi fissi scritti qui,
// mai dati inseriti dall'utente, quindi non c'è rischio di SQL injection
// (i valori variabili passano sempre dai parametri "?").
// ---------------------------------------------------------------------

// Colonne di un brano per gli elenchi (componente TrackList): il brano con il suo album,
// il suo artista e il colore del genere (usato per la copertina)
const COLONNE_BRANO = `
  b.id, b.titolo, b.durata_sec, b.esplicito, b.n_ascolti,
  al.id AS album_id, al.titolo AS album_titolo,
  ar.id AS artista_id, ar.nome AS artista_nome,
  g.colore`;

// Brani collegati ad album, artista e genere; brano, album e artista devono essere attivi
const DA_BRANI_ATTIVI = `
  FROM brano b
  JOIN album al ON al.id = b.album_id
  JOIN artista ar ON ar.id = al.artista_id
  JOIN genere g ON g.id = al.genere_id
  WHERE b.attivo = 1 AND al.attivo = 1 AND ar.attivo = 1`;

// Colonne di un album per le card
const COLONNE_ALBUM = `
  al.id, al.titolo, al.tipo, al.data_uscita,
  ar.id AS artista_id, ar.nome AS artista_nome,
  g.id AS genere_id, g.nome AS genere_nome, g.colore`;

// Album collegati ad artista e genere; album e artista devono essere attivi
const DA_ALBUM_ATTIVI = `
  FROM album al
  JOIN artista ar ON ar.id = al.artista_id
  JOIN genere g ON g.id = al.genere_id
  WHERE al.attivo = 1 AND ar.attivo = 1`;

// ---------------------------------------------------------------------
// Generi
// ---------------------------------------------------------------------

// Tutti i generi attivi in ordine alfabetico (barra laterale e home)
export function generiAttivi() {
  return db.prepare('SELECT id, nome, colore FROM genere WHERE attivo = 1 ORDER BY nome').all();
}

export function trovaGenere(id) {
  return db.prepare('SELECT id, nome, colore FROM genere WHERE id = ? AND attivo = 1').get(id);
}

// ---------------------------------------------------------------------
// Album
// ---------------------------------------------------------------------

export function trovaAlbum(id) {
  return db.prepare(`SELECT ${COLONNE_ALBUM} ${DA_ALBUM_ATTIVI} AND al.id = ?`).get(id);
}

// Le uscite più recenti
export function nuoveUscite(limite) {
  return db.prepare(`SELECT ${COLONNE_ALBUM} ${DA_ALBUM_ATTIVI} ORDER BY al.data_uscita DESC LIMIT ?`).all(limite);
}

// Gli album con più ascolti: per ogni album una sotto-query somma gli ascolti dei suoi brani
export function albumPiuAscoltati(limite) {
  return db
    .prepare(
      `SELECT ${COLONNE_ALBUM},
              (SELECT SUM(n_ascolti) FROM brano WHERE brano.album_id = al.id AND brano.attivo = 1) AS ascolti
       ${DA_ALBUM_ATTIVI}
       ORDER BY ascolti DESC
       LIMIT ?`
    )
    .all(limite);
}

export function albumDelGenere(genereId) {
  return db.prepare(`SELECT ${COLONNE_ALBUM} ${DA_ALBUM_ATTIVI} AND al.genere_id = ? ORDER BY al.data_uscita DESC`).all(genereId);
}

// Discografia di un artista, dalla più recente
export function albumDellArtista(artistaId) {
  return db.prepare(`SELECT ${COLONNE_ALBUM} ${DA_ALBUM_ATTIVI} AND ar.id = ? ORDER BY al.data_uscita DESC`).all(artistaId);
}

// ---------------------------------------------------------------------
// Brani
// ---------------------------------------------------------------------

// Un brano con i dati del suo album (anche la data di uscita, per mostrare l'anno)
export function trovaBrano(id) {
  return db.prepare(`SELECT ${COLONNE_BRANO}, al.data_uscita ${DA_BRANI_ATTIVI} AND b.id = ?`).get(id);
}

// Brani di un album nell'ordine delle tracce; "numero" è il numero mostrato nella tracklist
export function braniDellAlbum(albumId) {
  return db
    .prepare(`SELECT ${COLONNE_BRANO}, b.numero_traccia AS numero ${DA_BRANI_ATTIVI} AND al.id = ? ORDER BY b.numero_traccia`)
    .all(albumId);
}

// I brani più ascoltati di un artista
export function braniPopolariArtista(artistaId, limite) {
  return db
    .prepare(`SELECT ${COLONNE_BRANO} ${DA_BRANI_ATTIVI} AND ar.id = ? ORDER BY b.n_ascolti DESC LIMIT ?`)
    .all(artistaId, limite);
}

// ---------------------------------------------------------------------
// Artisti
// ---------------------------------------------------------------------

// Un artista con il numero dei suoi follower (calcolato con una sotto-query)
export function trovaArtista(id) {
  return db
    .prepare(
      `SELECT ar.id, ar.nome, ar.biografia, ar.verificato,
              (SELECT COUNT(*) FROM segue_artista WHERE artista_id = ar.id) AS follower
       FROM artista ar
       WHERE ar.id = ? AND ar.attivo = 1`
    )
    .get(id);
}

// Gli artisti con più follower. LEFT JOIN tiene anche gli artisti senza follower;
// GROUP BY raggruppa le righe per artista e COUNT conta i follower di ciascuno
export function artistiPopolari(limite) {
  return db
    .prepare(
      `SELECT ar.id, ar.nome, COUNT(s.utente_id) AS follower
       FROM artista ar
       LEFT JOIN segue_artista s ON s.artista_id = ar.id
       WHERE ar.attivo = 1
       GROUP BY ar.id
       ORDER BY follower DESC
       LIMIT ?`
    )
    .all(limite);
}

// ---------------------------------------------------------------------
// Playlist
// Un visitatore vede solo le playlist pubbliche e attive. Le playlist private le vedrà
// il proprietario, quando ci sarà il login (tappa 9).
// ---------------------------------------------------------------------

export function playlistEditoriali(limite) {
  return db
    .prepare(
      `SELECT id, nome, descrizione FROM playlist
       WHERE editoriale = 1 AND pubblica = 1 AND attiva = 1
       ORDER BY id
       LIMIT ?`
    )
    .all(limite);
}

// Una playlist con il nome del proprietario e il numero di follower
export function trovaPlaylist(id) {
  return db
    .prepare(
      `SELECT p.id, p.nome, p.descrizione, p.editoriale,
              u.nome_visualizzato AS proprietario_nome,
              (SELECT COUNT(*) FROM segue_playlist WHERE playlist_id = p.id) AS follower
       FROM playlist p
       JOIN utente u ON u.id = p.proprietario_id
       WHERE p.id = ? AND p.pubblica = 1 AND p.attiva = 1 AND u.attivo = 1`
    )
    .get(id);
}

// Brani di una playlist nell'ordine scelto dal proprietario (colonna posizione)
export function braniDellaPlaylist(playlistId) {
  return db
    .prepare(
      `SELECT ${COLONNE_BRANO}
       FROM playlist_brano pb
       JOIN brano b ON b.id = pb.brano_id
       JOIN album al ON al.id = b.album_id
       JOIN artista ar ON ar.id = al.artista_id
       JOIN genere g ON g.id = al.genere_id
       WHERE pb.playlist_id = ? AND b.attivo = 1 AND al.attivo = 1 AND ar.attivo = 1
       ORDER BY pb.posizione`
    )
    .all(playlistId);
}
