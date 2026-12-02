# REA di Spotify e Reafy

Progetto di **Programmazione per il Web** – A.A. 2026/27
Prof. Mario A. Bochicchio – Informatica e Tecnologie per la Produzione del Software

**Gruppo:** Domenico Staffone, Michelangelo Pansini

## Il progetto

Il progetto ha due obiettivi:

1. **Reverse engineering (REA) di Spotify**: studiare come funziona la piattaforma, cioè stakeholder, oggetti informativi, struttura delle pagine del web player, comunicazione tra client e server, architettura e basi di dati.
2. **Reafy**: una nostra versione semplificata, sviluppata con Next.js, React e SQLite. Riprende il nucleo di Spotify: catalogo di artisti, album e brani; ricerca; player sempre visibile; playlist e libreria personale; area artista; pannello di amministrazione.

## Contenuto del repository

```
ProgWEB/
├── reafy/         codice dell'applicazione (vedi reafy/README.md)
├── README.md      questo file
└── .gitignore     file che Git non deve salvare
```

I dettagli su tecnologie, comandi, struttura del codice e database sono in [reafy/README.md](reafy/README.md).

## Avvio rapido

Serve Node.js 26 o successivo.

```
cd reafy
npm install
npm run db:seed
npm run dev
```

Poi aprire http://localhost:3000. `npm run db:seed` crea il database e lo riempie con i dati di prova (account di prova in [reafy/README.md](reafy/README.md#dati-di-prova)).

## Stato del lavoro

Lo sviluppo procede a tappe, seguendo i punti del documento "Reafy – decisioni di progetto", con un commit per ogni tappa.

| Tappa | Contenuto | Stato |
|---|---|---|
| 1. Perimetro | progetto Next.js + React in JavaScript, CSS Modules, cartella `storage/` | fatto |
| 2. Scelte legate a SQLite | schema delle 12 tabelle, connessione (WAL, chiavi esterne), backup, test | fatto |
| 3. Dati di prova | `npm run db:seed` (popolamento della Tabella 13), hash delle password | fatto |
| 4. Layout generale | griglia CSS con aree nominate e tag semantici, componenti di base | fatto |
| 5. Pagine pubbliche | home, genere, artista, album, playlist, brano, pagina 404 | fatto |
| … | tappe successive | da fare |

## Lavorare con Git

Comandi principali, da lanciare nella cartella `ProgWEB`:

| Comando | Cosa fa |
|---|---|
| `git pull` | scarica le modifiche fatte dall'altro componente del gruppo |
| `git status` | mostra i file modificati e quelli nuovi |
| `git add .` | prepara tutte le modifiche per il commit |
| `git commit -m "messaggio"` | salva le modifiche preparate, con una descrizione |
| `git push` | invia i commit al repository remoto (es. GitHub) |

Cosa **non** finisce nel repository (vedi i file `.gitignore`): le librerie (`node_modules/`), i file generati da Next.js (`.next/`), il database e i suoi backup (`reafy/data/`), i file temporanei di Word e i file di sistema.
