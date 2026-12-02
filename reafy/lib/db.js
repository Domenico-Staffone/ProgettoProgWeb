// Connessione al database SQLite, condivisa da tutta l'applicazione.
// Chi deve leggere o scrivere dati scrive:  import db from '@/lib/db.js';
// e poi esegue le query, ad esempio:  db.prepare('SELECT * FROM genere').all();
//
// Questo file va usato solo sul server (Server Components, Route Handlers, script):
// il browser non può aprire il file del database.

// better-sqlite3: la libreria che permette a Node.js di usare un database SQLite
import Database from 'better-sqlite3';
// Moduli inclusi in Node.js: fs per leggere file e creare cartelle, path per comporre i percorsi
import fs from 'node:fs';
import path from 'node:path';

// Tutto il database sta in un unico file: data/reafy.db.
// process.cwd() è la cartella principale del progetto (quella da cui si avvia npm).
// I test usano invece un file temporaneo, che indicano nella variabile d'ambiente REAFY_DB.
const percorsoDb = process.env.REAFY_DB || path.join(process.cwd(), 'data', 'reafy.db');

// Crea la cartella del file se non esiste ancora (recursive: nessun errore se c'è già)
fs.mkdirSync(path.dirname(percorsoDb), { recursive: true });

// Apre il database; se il file non esiste, SQLite lo crea vuoto
const db = new Database(percorsoDb);

// Modalità WAL (Write-Ahead Logging): più letture possono avvenire insieme e
// non vengono bloccate da una scrittura; le scritture avvengono una alla volta.
// Per il carico previsto (in media un ascolto ogni 9 secondi) è più che sufficiente.
db.pragma('journal_mode = WAL');

// Fa rispettare le chiavi esterne (REFERENCES) e le cancellazioni a cascata.
// better-sqlite3 le attiva già da solo, ma lo scriviamo per chiarezza.
db.pragma('foreign_keys = ON');

// Esegue schema.sql: crea le tabelle e gli indici che non esistono ancora.
// Al primo avvio il database viene così creato completo; agli avvii successivi
// non cambia nulla, grazie a "IF NOT EXISTS".
const schema = fs.readFileSync(path.join(process.cwd(), 'db', 'schema.sql'), 'utf8');
db.exec(schema);

export default db;
