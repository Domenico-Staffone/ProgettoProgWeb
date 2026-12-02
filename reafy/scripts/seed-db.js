// Script dei dati di prova: si avvia con  npm run db:seed
//
// Cancella tutti i dati, ricrea le tabelle da db/schema.sql e le riempie con un catalogo
// inventato ma realistico: utenti, artisti, generi, album, brani, playlist, "mi piace",
// artisti e playlist seguiti, ascolti.
//
// Le quantità sono quelle del popolamento iniziale della stima dimensionale
// (Tabella 13 della documentazione) e si possono cambiare nelle costanti qui sotto.
//
// Account di prova (tutti gli utenti hanno la password PASSWORD_DEMO):
//   admin@reafy.test         amministratore
//   ascoltatore@reafy.test   ascoltatore
//   artista@reafy.test       artista, gestisce il profilo dell'artista con id 1
//
// File audio e immagini non sono inclusi: audio_url contiene il percorso (dentro storage/)
// in cui andrà messo l'MP3, mentre copertine e foto restano vuote e l'interfaccia mostra
// al loro posto un riquadro colorato.

import fs from 'node:fs';
import path from 'node:path';
import db from '../lib/db.js';
import { creaHash } from '../lib/password.js';

// ---------------------------------------------------------------------
// Quantità e costanti
// ---------------------------------------------------------------------
const NUM_UTENTI = 100;
const NUM_ARTISTI_CON_ACCOUNT = 10; // i primi 10 artisti hanno un account che li gestisce
const NUM_ALBUM = 80;               // con 1-12 brani ciascuno: circa 600 brani in tutto
const NUM_PLAYLIST = 150;           // con 10-30 brani ciascuna: circa 3.000 righe in playlist_brano
const NUM_MI_PIACE = 2000;
const NUM_SEGUE_ARTISTA = 400;
const NUM_SEGUE_PLAYLIST = 300;
const NUM_ASCOLTI = 5000;

const PASSWORD_DEMO = 'reafy2026';

// Email degli account di prova, in base all'id dell'utente
const ACCOUNT_DEMO = { 1: 'admin@reafy.test', 2: 'ascoltatore@reafy.test', 3: 'artista@reafy.test' };

// Un giorno in millisecondi e l'istante attuale: servono per inventare date nel passato
const GIORNO = 24 * 60 * 60 * 1000;
const ADESSO = Date.now();

// Tabelle nell'ordine di creazione: prima quelle a cui le altre fanno riferimento
const TABELLE = [
  'utente', 'artista', 'genere', 'album', 'brano', 'playlist',
  'playlist_brano', 'brano_piaciuto', 'segue_artista', 'segue_playlist', 'ascolto', 'sessione',
];

// ---------------------------------------------------------------------
// Elenchi di parole da cui si costruiscono nomi e titoli
// ---------------------------------------------------------------------
const NOMI = ['Giulia', 'Marco', 'Sara', 'Luca', 'Chiara', 'Matteo', 'Elena', 'Davide', 'Francesca', 'Andrea',
  'Martina', 'Simone', 'Alessia', 'Federico', 'Valentina', 'Lorenzo', 'Sofia', 'Gabriele', 'Anna', 'Riccardo'];
const COGNOMI = ['Rossi', 'Bianchi', 'Ferri', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo',
  'Conti', 'Costa', 'Fontana', 'Moretti', 'Barbieri', 'Lombardi', 'Rinaldi', 'Caruso', 'Ferrara', 'Galli'];
const GRUPPI = ['Neon Lagoon', 'I Pionieri', 'Marea Alta', 'Vetro Blu', 'Gli Astronauti', 'Fiori di Ferro',
  'Radio Lontana', 'La Stanza Gialla', 'Nebbia', 'I Satelliti', 'Polvere di Stelle', 'Onde Corte',
  'Bassa Marea', 'Lanterne', 'Il Giardino Elettrico', 'Treni Notturni', 'Cartoline', 'Luce Fredda',
  'Vento del Nord', 'Le Comete'];
const CITTA = ['Bari', 'Milano', 'Roma', 'Napoli', 'Torino', 'Bologna', 'Firenze', 'Lecce', 'Palermo', 'Genova'];
const PAROLE = ['Notte', 'Mare', 'Luce', 'Città', 'Vento', 'Cuore', 'Strada', 'Estate', 'Luna', 'Fuoco',
  'Pioggia', 'Silenzio', 'Sogno', 'Orizzonte', 'Neve', 'Fiume', 'Specchio', 'Treno', 'Sole', 'Cielo'];
const COMPLEMENTI = ['di vetro', 'senza fine', 'a mezzanotte', 'nel vento', "d'agosto", 'di carta', 'in città',
  'sul fiume', 'per sempre', 'da lontano', 'di neon', 'in bianco e nero', 'sotto zero', 'al tramonto', 'blu'];

// Nomi degli artisti: 20 solisti (nome e cognome) e 20 gruppi, quindi 40 artisti
const NOMI_ARTISTI = [...NOMI.map((nome, i) => `${nome} ${COGNOMI[i]}`), ...GRUPPI];

// I 12 generi della stima dimensionale, ognuno con il colore della sua card in "Sfoglia"
const GENERI = [
  ['Pop', '#E13300'], ['Rock', '#B4471B'], ['Hip hop', '#8D67AB'], ['Elettronica', '#1E3264'],
  ['Jazz', '#477D95'], ['Classica', '#7D4B32'], ['Indie', '#608108'], ['R&B', '#DC148C'],
  ['Metal', '#535353'], ['Folk', '#27856A'], ['Reggae', '#B06239'], ['Cantautorato', '#E8115B'],
];

// Le playlist editoriali, curate dall'amministratore: [nome, descrizione]
const PLAYLIST_EDITORIALI = [
  ['Top Italia', 'I brani più ascoltati del momento su Reafy.'],
  ['Novità della settimana', 'Le uscite più fresche, aggiornate ogni venerdì.'],
  ['Relax', 'Musica tranquilla per staccare.'],
  ['Concentrazione', 'Sottofondo per studiare e lavorare.'],
  ['Allenamento', 'Ritmo alto per la palestra.'],
  ['Viaggio in auto', 'Da cantare a squarciagola.'],
  ['Serata tra amici', 'La colonna sonora della festa.'],
  ['Buongiorno', 'Per iniziare bene la giornata.'],
  ['Notte fonda', 'Per le ore piccole.'],
  ['Pioggia e caffè', 'Atmosfere da giornata grigia.'],
  ['Classici di domani', 'Brani destinati a durare.'],
  ['Scoperte indie', "Artisti emergenti da tenere d'occhio."],
  ['Acustico', 'Chitarre e voci, senza effetti.'],
  ['Estate', 'Sole, mare e ritornelli.'],
  ['Cena elegante', 'Sottofondo raffinato.'],
];
// Nomi per le playlist create dagli utenti
const NOMI_PLAYLIST = ['Preferiti', 'In macchina', 'Sabato sera', 'Studio', 'Corsa', 'Ricordi', 'Cucina',
  'Lunedì', 'Domenica mattina', 'Da riascoltare', 'Vacanze', 'Palestra', 'Per dormire', 'Festa', 'Scoperte'];

// ---------------------------------------------------------------------
// Numeri casuali "ripetibili"
// Math.random() darebbe dati diversi a ogni esecuzione. Questo piccolo generatore
// (Park-Miller) parte sempre dallo stesso "seme", quindi produce sempre la stessa sequenza:
// ogni "npm run db:seed" crea esattamente gli stessi dati, con gli stessi id.
// ---------------------------------------------------------------------
let seme = 2026;
function casuale() {
  seme = (seme * 16807) % 2147483647;
  return seme / 2147483647; // numero tra 0 e 1, come Math.random()
}

// Numero intero tra min e max, estremi compresi
function intero(min, max) {
  return min + Math.floor(casuale() * (max - min + 1));
}

// Un elemento a caso di un array
function scegli(elenco) {
  return elenco[Math.floor(casuale() * elenco.length)];
}

// L'istante di "giorni" giorni fa, in millisecondi
function giorniFa(giorni) {
  return ADESSO - giorni * GIORNO;
}

// Titolo inventato per album e brani, es. "Luce di vetro" (a volte una parola sola, es. "Neve")
function creaTitolo() {
  return casuale() < 0.2 ? scegli(PAROLE) : `${scegli(PAROLE)} ${scegli(COMPLEMENTI)}`;
}

// ---------------------------------------------------------------------
// Funzioni che riempiono le tabelle.
// Le tabelle sono appena state ricreate vuote, quindi gli id partono da 1 e
// crescono di 1 a ogni riga: l'utente creato per decimo ha id 10, e così via.
// ---------------------------------------------------------------------

// Cancella tutte le tabelle e le ricrea vuote da schema.sql
function svuotaDatabase() {
  // si cancellano in ordine inverso, cioè prima le tabelle che contengono le chiavi esterne
  for (const tabella of [...TABELLE].reverse()) {
    // i nomi delle tabelle non si possono passare come parametri "?", quindi li scriviamo
    // nel testo della query: è sicuro, perché vengono dall'elenco fisso TABELLE
    db.exec(`DROP TABLE IF EXISTS ${tabella}`);
  }
  db.exec(fs.readFileSync(path.join(process.cwd(), 'db', 'schema.sql'), 'utf8'));
}

function creaGeneri() {
  const inserisci = db.prepare('INSERT INTO genere (nome, colore) VALUES (?, ?)');
  for (const [nome, colore] of GENERI) {
    inserisci.run(nome, colore);
  }
}

function creaUtenti() {
  const inserisci = db.prepare(
    `INSERT INTO utente (email, password_hash, nome_visualizzato, data_nascita, paese, ruolo, piano, data_registrazione, attivo)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  // L'hash si calcola una volta sola e vale per tutti: scrypt è lento apposta,
  // e ripeterlo 100 volte allungherebbe lo script di parecchi secondi
  const hash = creaHash(PASSWORD_DEMO);

  for (let id = 1; id <= NUM_UTENTI; id++) {
    const nome = scegli(NOMI);
    const cognome = scegli(COGNOMI);
    // Ruolo: l'utente 1 è l'amministratore; dal 3 al 12 sono account artista; gli altri ascoltatori
    let ruolo = 'ascoltatore';
    if (id === 1) ruolo = 'admin';
    else if (id >= 3 && id <= 2 + NUM_ARTISTI_CON_ACCOUNT) ruolo = 'artista';

    inserisci.run(
      // gli account di prova hanno un'email facile da ricordare (?? = "se non c'è, usa l'altra")
      ACCOUNT_DEMO[id] ?? `${nome}.${cognome}${id}@example.com`.toLowerCase(),
      hash,
      `${nome} ${cognome}`,
      giorniFa(intero(16 * 365, 60 * 365)),                    // età tra 16 e 60 anni
      casuale() < 0.85 ? 'IT' : scegli(['FR', 'DE', 'ES', 'GB', 'US']),
      ruolo,
      casuale() < 0.3 ? 'premium' : 'free',                     // circa un utente su tre è premium
      giorniFa(intero(30, 730)),                                // iscritto negli ultimi due anni
      id % 20 === 0 ? 0 : 1                                     // un utente ogni 20 è disattivato
    );
  }
}

// Restituisce il genere principale di ogni artista (posizione 0 = artista con id 1):
// serve per dare ai suoi album un genere coerente
function creaArtisti() {
  const inserisci = db.prepare(
    'INSERT INTO artista (nome, biografia, verificato, utente_id, attivo) VALUES (?, ?, ?, ?, ?)'
  );
  const generePerArtista = [];

  NOMI_ARTISTI.forEach((nome, i) => {
    const id = i + 1;
    const genereId = intero(1, GENERI.length);
    generePerArtista.push(genereId);

    inserisci.run(
      nome,
      `${nome}: progetto musicale nato a ${scegli(CITTA)} nel ${intero(1995, 2022)}. Genere: ${GENERI[genereId - 1][0]}.`,
      casuale() < 0.3 ? 1 : 0,                                  // circa un artista su tre è verificato
      // l'artista k è gestito dall'utente k + 2 (gli account artista vanno dal 3 al 12)
      id <= NUM_ARTISTI_CON_ACCOUNT ? id + 2 : null,
      id % 20 === 0 ? 0 : 1                                     // un artista ogni 20 è nascosto
    );
  });
  return generePerArtista;
}

// Crea album e brani; restituisce l'elenco dei brani (id e durata), che serve per
// riempire playlist, "mi piace" e ascolti
function creaAlbumEBrani(generePerArtista) {
  const inserisciAlbum = db.prepare(
    'INSERT INTO album (titolo, tipo, data_uscita, artista_id, genere_id, attivo) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const inserisciBrano = db.prepare(
    'INSERT INTO brano (titolo, durata_sec, numero_traccia, esplicito, audio_url, album_id) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const brani = [];

  for (let albumId = 1; albumId <= NUM_ALBUM; albumId++) {
    // i primi album vanno uno per artista (così ognuno ne ha almeno uno), gli altri a caso
    const artistaId = albumId <= NOMI_ARTISTI.length ? albumId : intero(1, NOMI_ARTISTI.length);
    // tipo: circa 70% album, 15% EP, 15% singoli; il numero di brani dipende dal tipo
    const x = casuale();
    const tipo = x < 0.7 ? 'album' : x < 0.85 ? 'ep' : 'singolo';
    const numBrani = tipo === 'album' ? intero(8, 12) : tipo === 'ep' ? intero(3, 5) : 1;
    const titoloAlbum = creaTitolo();

    inserisciAlbum.run(
      titoloAlbum,
      tipo,
      giorniFa(intero(0, 14 * 365)),                            // uscito negli ultimi 14 anni
      artistaId,
      generePerArtista[artistaId - 1],
      albumId % 20 === 0 ? 0 : 1                                // un album ogni 20 è ritirato
    );

    for (let numero = 1; numero <= numBrani; numero++) {
      const durata = intero(120, 330);                          // tra 2 e 5 minuti e mezzo
      const risultato = inserisciBrano.run(
        tipo === 'singolo' ? titoloAlbum : creaTitolo(),        // il singolo ha il titolo dell'album
        durata,
        numero,
        casuale() < 0.1 ? 1 : 0,                                // circa un brano su 10 è esplicito
        `audio/brano-${brani.length + 1}.mp3`,                  // percorso dentro storage/
        albumId
      );
      brani.push({ id: risultato.lastInsertRowid, durata });
    }
  }
  return brani;
}

// Crea le playlist (prima le editoriali, poi quelle degli utenti) con i loro brani.
// Restituisce le playlist pubbliche e attive (id e proprietario), che si possono seguire.
function creaPlaylist(brani) {
  const inserisciPlaylist = db.prepare(
    `INSERT INTO playlist (nome, descrizione, pubblica, editoriale, proprietario_id, data_creazione, attiva, eliminata_il)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const inserisciBrano = db.prepare(
    'INSERT INTO playlist_brano (playlist_id, brano_id, posizione, data_aggiunta) VALUES (?, ?, ?, ?)'
  );
  const seguibili = [];

  for (let id = 1; id <= NUM_PLAYLIST; id++) {
    const editoriale = id <= PLAYLIST_EDITORIALI.length;
    // le editoriali appartengono all'amministratore (utente 1), le altre a un utente a caso
    const [nome, descrizione] = editoriale ? PLAYLIST_EDITORIALI[id - 1] : [scegli(NOMI_PLAYLIST), null];
    const proprietario = editoriale ? 1 : intero(2, NUM_UTENTI);
    const pubblica = editoriale || id % 5 !== 0;                // una playlist utente ogni 5 è privata
    const eliminata = !editoriale && id % 30 === 1;             // poche playlist eliminate (recuperabili)
    const dataCreazione = giorniFa(intero(31, 365));

    inserisciPlaylist.run(
      nome,
      descrizione,
      pubblica ? 1 : 0,
      editoriale ? 1 : 0,
      proprietario,
      dataCreazione,
      eliminata ? 0 : 1,
      eliminata ? giorniFa(intero(1, 30)) : null                // eliminata negli ultimi 30 giorni
    );

    // Da 10 a 30 brani diversi: un Set non accetta doppioni, quindi si aggiungono
    // brani a caso finché non si raggiunge il numero voluto
    const scelti = new Set();
    const quanti = intero(10, 30);
    while (scelti.size < quanti) {
      scelti.add(scegli(brani).id);
    }
    let posizione = 1;
    for (const branoId of scelti) {
      inserisciBrano.run(id, branoId, posizione, dataCreazione);
      posizione++;
    }

    if (pubblica && !eliminata) seguibili.push({ id, proprietario });
  }
  return seguibili;
}

// Le tre funzioni seguenti usano "INSERT OR IGNORE": se la coppia esiste già (chiave
// primaria), SQLite salta la riga senza dare errore. .changes vale 1 se la riga è stata
// inserita e 0 se è stata saltata, quindi si va avanti finché non se ne sono inserite abbastanza.
// L'utente 1 (amministratore) è escluso: le attività sono degli utenti da 2 in poi.

function creaMiPiace(brani) {
  const inserisci = db.prepare(
    'INSERT OR IGNORE INTO brano_piaciuto (utente_id, brano_id, data_aggiunta) VALUES (?, ?, ?)'
  );
  let inseriti = 0;
  while (inseriti < NUM_MI_PIACE) {
    inseriti += inserisci.run(intero(2, NUM_UTENTI), scegli(brani).id, giorniFa(intero(0, 365))).changes;
  }
}

function creaSegueArtista() {
  const inserisci = db.prepare('INSERT OR IGNORE INTO segue_artista (utente_id, artista_id, data) VALUES (?, ?, ?)');
  let inseriti = 0;
  while (inseriti < NUM_SEGUE_ARTISTA) {
    inseriti += inserisci.run(intero(2, NUM_UTENTI), intero(1, NOMI_ARTISTI.length), giorniFa(intero(0, 365))).changes;
  }
}

function creaSeguePlaylist(seguibili) {
  const inserisci = db.prepare('INSERT OR IGNORE INTO segue_playlist (utente_id, playlist_id, data) VALUES (?, ?, ?)');
  let inseriti = 0;
  while (inseriti < NUM_SEGUE_PLAYLIST) {
    const utente = intero(2, NUM_UTENTI);
    const playlist = scegli(seguibili);
    if (utente === playlist.proprietario) continue;             // non si segue la propria playlist
    inseriti += inserisci.run(utente, playlist.id, giorniFa(intero(0, 365))).changes;
  }
}

function creaAscolti(brani) {
  const inserisci = db.prepare(
    'INSERT INTO ascolto (utente_id, brano_id, data_ora, secondi_ascoltati) VALUES (?, ?, ?, ?)'
  );
  // 30 "successi" scelti a caso ricevono metà degli ascolti: così alcuni brani risultano
  // molto più ascoltati degli altri, come nella realtà
  const successi = [];
  for (let i = 0; i < 30; i++) {
    successi.push(scegli(brani));
  }

  for (let i = 0; i < NUM_ASCOLTI; i++) {
    // un ascolto sì e uno no va a un successo, gli altri a un brano qualsiasi
    const brano = i % 2 === 0 ? scegli(successi) : scegli(brani);
    inserisci.run(
      intero(2, NUM_UTENTI),
      brano.id,
      ADESSO - intero(0, 90 * GIORNO),                          // negli ultimi 90 giorni
      intero(30, brano.durata)                                  // almeno 30 secondi, al massimo tutto il brano
    );
  }
  // Aggiorna il dato ridondante brano.n_ascolti: per ogni brano conta le sue righe in ascolto
  db.exec('UPDATE brano SET n_ascolti = (SELECT COUNT(*) FROM ascolto WHERE ascolto.brano_id = brano.id)');
}

// ---------------------------------------------------------------------
// Esecuzione
// db.transaction(funzione) restituisce una nuova funzione che esegue tutto in un'unica
// transazione: o va tutto a buon fine, o in caso di errore il database resta com'era.
// È anche molto più veloce, perché SQLite scrive su disco una volta sola, alla fine.
// ---------------------------------------------------------------------
const popola = db.transaction(() => {
  svuotaDatabase();
  creaGeneri();
  creaUtenti();
  const generePerArtista = creaArtisti();
  const brani = creaAlbumEBrani(generePerArtista);
  const seguibili = creaPlaylist(brani);
  creaMiPiace(brani);
  creaSegueArtista();
  creaSeguePlaylist(seguibili);
  creaAscolti(brani);
});
popola();

// Riepilogo: quante righe ci sono in ogni tabella
console.log('Database popolato:');
for (const tabella of TABELLE) {
  const { n } = db.prepare(`SELECT COUNT(*) AS n FROM ${tabella}`).get();
  console.log(`  ${tabella.padEnd(16)} ${n}`);
}
db.close();
