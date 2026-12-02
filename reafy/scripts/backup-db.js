// Script di backup del database: si avvia con  npm run db:backup
// Salva una copia completa di data/reafy.db nella cartella data/backup/.
//
// Usa il comando SQL "VACUUM INTO", che scrive una copia del database in un nuovo
// file: funziona anche mentre l'app è avviata, quindi non serve fermare il server.

import fs from 'node:fs';
import path from 'node:path';
// Apre lo stesso database usato dall'applicazione
import db from '../lib/db.js';

// Crea la cartella dei backup se non esiste
const cartellaBackup = path.join(process.cwd(), 'data', 'backup');
fs.mkdirSync(cartellaBackup, { recursive: true });

// Nome del file con data e ora (ora UTC), ad esempio reafy-2026-12-02T15-30-00.db.
// toISOString() restituisce "2026-12-02T15:30:00.000Z": teniamo i primi 19 caratteri
// e sostituiamo i ":" con "-", perché Windows non li ammette nei nomi dei file.
const dataOra = new Date().toISOString().slice(0, 19).replaceAll(':', '-');
const fileBackup = path.join(cartellaBackup, `reafy-${dataOra}.db`);

// Il "?" è un parametro: better-sqlite3 lo sostituisce con il percorso del file
// in modo sicuro, senza doverlo incollare a mano dentro il testo della query
db.prepare('VACUUM INTO ?').run(fileBackup);
db.close();

console.log(`Backup creato: ${fileBackup}`);
