# Reafy

Web app di streaming musicale ispirata a Spotify, realizzata per l'esame di Programmazione per il Web (A.A. 2026/27) dopo la REA (reverse engineering) del web player di Spotify.

## Perimetro

**Cosa fa Reafy:** catalogo di artisti, album e brani; ricerca; ascolto con un player sempre visibile; playlist e libreria personale (brani piaciuti, artisti e playlist seguiti); cronologia degli ascolti; un'area in cui gli artisti pubblicano la propria musica; un pannello di amministrazione.

**Cosa resta fuori:** pagamenti e abbonamenti reali (il piano free/premium è solo un dato dimostrativo), pubblicità, podcast, raccomandazioni con machine learning, Spotify Connect, ascolto offline.

**Audio:** solo brani con licenza libera (ad esempio Creative Commons).

## Tecnologie

Scelte perché ogni riga di codice sia semplice da capire e da spiegare.

| Parte | Tecnologia | Perché |
|---|---|---|
| Runtime | Node.js 26 LTS | esegue JavaScript sul server |
| Framework | Next.js 16 (App Router) | pagine, rendering lato server e API REST nello stesso progetto |
| Interfaccia | React 19, in JavaScript | componenti dell'interfaccia |
| Database | SQLite tramite better-sqlite3 13, con query SQL scritte a mano | un solo file, nessun server da installare |
| Stili | CSS normale + CSS Modules | ogni componente ha il suo file `.module.css` |
| File audio e immagini | cartella `storage/` del progetto | nessun servizio esterno da avviare |
| Login | fatto a mano: hash della password con `crypto` di Node, tabella `sessione` e cookie httpOnly | *(tappa successiva)* |
| Stato del player | React Context | *(tappa successiva)* |
| Test | `node:test`, il test runner incluso in Node.js | nessuna libreria in più |

## Installazione e avvio

Serve Node.js 26 o successivo.

```
npm install
npm run dev
```

Poi aprire http://localhost:3000. Al primo avvio il database `data/reafy.db` viene creato in automatico, con tutte le tabelle.

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | avvia l'app in modalità sviluppo (si aggiorna a ogni modifica dei file) |
| `npm run build` | prepara la versione di produzione |
| `npm start` | avvia la versione di produzione (dopo `npm run build`) |
| `npm test` | esegue i test su un database temporaneo |
| `npm run db:backup` | salva una copia del database in `data/backup/` |

## Struttura delle cartelle

```
reafy/
├── app/                 pagine dell'applicazione (ogni cartella è un indirizzo del sito)
│   ├── layout.js        guscio HTML comune a tutte le pagine
│   ├── globals.css      stili globali e colori (variabili CSS)
│   ├── page.js          home page (per ora provvisoria: mostra lo stato del database)
│   └── page.module.css  stili della home
├── db/
│   └── schema.sql       le 12 tabelle del database, con vincoli e indici
├── lib/
│   └── db.js            apre il database e lo condivide con il resto dell'app
├── scripts/
│   └── backup-db.js     backup del database (npm run db:backup)
├── tests/
│   └── db.test.js       test dello schema (npm test)
├── storage/             file audio e immagini caricati (vedi storage/README.md)
└── data/                il file del database e i backup (creata da sola, esclusa da Git)
```

## File di configurazione

Il formato JSON non ammette commenti, quindi questi due file sono spiegati qui.

**`package.json`** – la "carta d'identità" del progetto per npm:
- `"type": "module"`: nei file `.js` si usano `import` ed `export` (moduli ES), come nel codice di Next.js;
- `"engines"`: la versione minima di Node.js richiesta;
- `"scripts"`: i comandi della tabella qui sopra (`npm run <nome>`);
- `"dependencies"`: le librerie usate (Next.js, React, react-dom per disegnare React nel browser, better-sqlite3). Il simbolo `^` accetta gli aggiornamenti che non cambiano la versione principale; le versioni esatte installate sono salvate in `package-lock.json`.

**`jsconfig.json`** – definisce l'abbreviazione `@/`, che indica la cartella principale del progetto: da qualunque pagina si può scrivere `import db from '@/lib/db.js'` invece di `'../../../lib/db.js'`.

## Database: le scelte legate a SQLite

- **Un solo file** (`data/reafy.db`): il database deve stare sullo stesso computer dell'app, quindi c'è un solo server applicativo. Per una demo online serve un server con disco persistente (non serverless), oppure Turso, un servizio gestito compatibile con SQLite.
- **Modalità WAL**: più letture possono avvenire insieme, le scritture una alla volta. Il carico previsto è basso (in media un ascolto ogni 9 secondi); la documentazione di SQLite considera adatti i siti con meno di 100.000 visite al giorno (stima prudente).
- **Tipi**: SQLite non ha tipi booleani né date. Vero/falso si salva come `INTEGER` 0/1; date e orari come millisecondi dal 1/1/1970 (lo stesso numero di `Date.now()` in JavaScript, e occupa meno spazio del testo).
- **Lunghezze massime** (es. email 100 caratteri): SQLite non le impone, quindi le controlla l'applicazione; i limiti sono indicati nei commenti di `schema.sql`.
- **Valori ammessi**: ruolo, piano e tipo di album sono testi limitati da un vincolo `CHECK`.
- **Chiavi esterne** attive, con cancellazione a cascata sulle tabelle delle relazioni molti-a-molti.
- **Indici** sulle chiavi esterne usate dalle viste elenco e su `ascolto(utente_id, data_ora)` per la cronologia. La ricerca userà `LIKE`: con qualche migliaio di righe bastano pochi millisecondi (se servirà, SQLite offre anche la ricerca full-text FTS5).
- **Backup** con `VACUUM INTO`, anche ad app avviata (`npm run db:backup`).
- **Test** su un file SQLite temporaneo, ricreato a ogni esecuzione.
- **Modificare lo schema**: `CREATE TABLE IF NOT EXISTS` non cambia le tabelle già esistenti. Dopo aver modificato `db/schema.sql`, fermare l'app, cancellare la cartella `data/` (prima fare un backup se contiene dati utili) e riavviare: il database viene ricreato da zero.
