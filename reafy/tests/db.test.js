// Test del database: si avviano con  npm test
// Usano il test runner incluso in Node.js (node:test), quindi nessuna libreria in più.
// Ogni esecuzione crea un database SQLite temporaneo nuovo e lo cancella alla fine:
// i test non toccano mai il database vero (data/reafy.db).

import { test, after } from 'node:test';
// assert: funzioni di verifica; se una verifica fallisce, il test fallisce
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// 1) Scegliamo un file temporaneo nella cartella dei file temporanei del sistema.
//    Date.now() nel nome lo rende diverso a ogni esecuzione.
const fileTest = path.join(os.tmpdir(), `reafy-test-${Date.now()}.db`);
// lib/db.js legge questa variabile per sapere quale file aprire
process.env.REAFY_DB = fileTest;

// 2) Solo ora importiamo lib/db.js, con un import "dinamico" (await import):
//    un import normale in cima al file verrebbe eseguito prima della riga sopra
//    e aprirebbe il database vero.
const { default: db } = await import('../lib/db.js');

// 3) Alla fine di tutti i test chiudiamo il database e cancelliamo i file temporanei
//    (in modalità WAL SQLite usa anche i file di appoggio -wal e -shm)
after(() => {
  db.close();
  for (const file of [fileTest, `${fileTest}-wal`, `${fileTest}-shm`]) {
    fs.rmSync(file, { force: true }); // force: nessun errore se il file non c'è
  }
});

// Dati di prova minimi, inseriti una volta sola e usati dai test qui sotto.
// I "?" sono parametri: better-sqlite3 li sostituisce, in ordine, con i valori passati a .run().
// .run() restituisce lastInsertRowid, cioè l'id assegnato alla riga appena inserita.
const ora = Date.now();
const utenteId = db
  .prepare('INSERT INTO utente (email, password_hash, nome_visualizzato, data_registrazione) VALUES (?, ?, ?, ?)')
  .run('prova@reafy.it', 'hash-finto', 'Utente di prova', ora).lastInsertRowid;
const artistaId = db.prepare('INSERT INTO artista (nome) VALUES (?)').run('Artista di prova').lastInsertRowid;
const genereId = db.prepare('INSERT INTO genere (nome, colore) VALUES (?, ?)').run('Rock', '#E13300').lastInsertRowid;
const albumId = db
  .prepare('INSERT INTO album (titolo, artista_id, genere_id) VALUES (?, ?, ?)')
  .run('Album di prova', artistaId, genereId).lastInsertRowid;
const branoId = db
  .prepare('INSERT INTO brano (titolo, durata_sec, numero_traccia, audio_url, album_id) VALUES (?, ?, ?, ?, ?)')
  .run('Brano di prova', 200, 1, 'storage/audio/prova.mp3', albumId).lastInsertRowid;

test('schema.sql crea le 12 tabelle', () => {
  // sqlite_master è la tabella interna in cui SQLite descrive tabelle e indici
  const righe = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all();
  const nomi = righe.map((riga) => riga.name);
  assert.deepEqual(nomi, [
    'album', 'artista', 'ascolto', 'brano', 'brano_piaciuto', 'genere',
    'playlist', 'playlist_brano', 'segue_artista', 'segue_playlist', 'sessione', 'utente',
  ]);
});

test('modalità WAL e chiavi esterne sono attive', () => {
  // { simple: true } fa restituire solo il valore invece di un elenco di righe
  assert.equal(db.pragma('journal_mode', { simple: true }), 'wal');
  assert.equal(db.pragma('foreign_keys', { simple: true }), 1);
});

test('le date tornano indietro come millisecondi', () => {
  const utente = db.prepare('SELECT data_registrazione FROM utente WHERE id = ?').get(utenteId);
  assert.equal(utente.data_registrazione, ora);
  // dallo stesso numero JavaScript ricava la data
  assert.equal(new Date(utente.data_registrazione).getTime(), ora);
});

test("l'email deve essere unica", () => {
  const inserisci = () =>
    db
      .prepare('INSERT INTO utente (email, password_hash, nome_visualizzato, data_registrazione) VALUES (?, ?, ?, ?)')
      .run('prova@reafy.it', 'altro-hash', 'Copia', ora);
  // assert.throws verifica che la funzione lanci un errore con questo messaggio
  assert.throws(inserisci, /UNIQUE constraint failed/);
});

test('il CHECK rifiuta un ruolo non previsto', () => {
  const inserisci = () =>
    db
      .prepare('INSERT INTO utente (email, password_hash, nome_visualizzato, data_registrazione, ruolo) VALUES (?, ?, ?, ?, ?)')
      .run('altro@reafy.it', 'hash', 'Altro', ora, 'superuser');
  assert.throws(inserisci, /CHECK constraint failed/);
});

test('la chiave esterna rifiuta un artista inesistente', () => {
  const inserisci = () =>
    db.prepare('INSERT INTO album (titolo, artista_id, genere_id) VALUES (?, ?, ?)').run('Album orfano', 999, genereId);
  assert.throws(inserisci, /FOREIGN KEY constraint failed/);
});

test('un ascolto conta solo dopo almeno 30 secondi', () => {
  const inserisciAscolto = db.prepare(
    'INSERT INTO ascolto (utente_id, brano_id, data_ora, secondi_ascoltati) VALUES (?, ?, ?, ?)'
  );
  assert.throws(() => inserisciAscolto.run(utenteId, branoId, ora, 10), /CHECK constraint failed/);
  // 45 secondi: l'ascolto viene salvato (changes = numero di righe inserite)
  assert.equal(inserisciAscolto.run(utenteId, branoId, ora, 45).changes, 1);
});

test('un brano compare al massimo una volta nella stessa playlist', () => {
  const playlistId = db
    .prepare('INSERT INTO playlist (nome, proprietario_id, data_creazione) VALUES (?, ?, ?)')
    .run('Playlist doppia', utenteId, ora).lastInsertRowid;
  const aggiungi = db.prepare(
    'INSERT INTO playlist_brano (playlist_id, brano_id, posizione, data_aggiunta) VALUES (?, ?, ?, ?)'
  );
  aggiungi.run(playlistId, branoId, 1, ora);
  // stesso brano in posizione 2: viola la chiave primaria (playlist_id, brano_id)
  assert.throws(() => aggiungi.run(playlistId, branoId, 2, ora), /UNIQUE constraint failed/);
});

test('cancellando una playlist si cancellano a cascata i suoi brani', () => {
  const playlistId = db
    .prepare('INSERT INTO playlist (nome, proprietario_id, data_creazione) VALUES (?, ?, ?)')
    .run('Playlist da cancellare', utenteId, ora).lastInsertRowid;
  db.prepare('INSERT INTO playlist_brano (playlist_id, brano_id, posizione, data_aggiunta) VALUES (?, ?, ?, ?)')
    .run(playlistId, branoId, 1, ora);

  // funzione di supporto: quante righe ha questa playlist nella tabella ponte
  const contaBrani = () =>
    db.prepare('SELECT COUNT(*) AS n FROM playlist_brano WHERE playlist_id = ?').get(playlistId).n;

  assert.equal(contaBrani(), 1);
  // cancellazione fisica (DP) della playlist: ON DELETE CASCADE toglie anche la riga collegata
  db.prepare('DELETE FROM playlist WHERE id = ?').run(playlistId);
  assert.equal(contaBrani(), 0);
});
