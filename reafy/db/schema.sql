-- =====================================================================
-- Reafy – schema del database (SQLite)
--
-- 12 tabelle:
--   * 6 entità: utente, artista, genere, album, brano, playlist
--   * 5 tabelle per le relazioni molti-a-molti: playlist_brano, brano_piaciuto,
--     segue_artista, segue_playlist, ascolto
--   * sessione: le sessioni di login (usata dal login fatto a mano)
--
-- Regole valide per tutto il file:
--   * id INTEGER PRIMARY KEY: è l'identificatore interno di SQLite (rowid).
--     Il numero viene assegnato in automatico quando si inserisce una riga.
--   * Vero/falso: SQLite non ha un tipo booleano, quindi si usa INTEGER
--     con 0 = falso e 1 = vero (il CHECK impedisce altri valori).
--   * Date e orari: SQLite non ha un tipo data, quindi si salvano come
--     millisecondi trascorsi dal 1/1/1970 (INTEGER). È lo stesso numero che
--     JavaScript restituisce con Date.now() e che si riconverte con new Date(numero).
--   * Testi: TEXT. SQLite non impone una lunghezza massima, quindi i limiti
--     (es. email al massimo 100 caratteri) li controlla l'applicazione prima
--     di salvare; qui sono indicati nei commenti.
--   * Cancellazione logica: le colonne attivo/attiva (1 = visibile, 0 = nascosto)
--     tolgono un elemento dal sito senza cancellarlo dal database.
--   * IF NOT EXISTS: il file si può eseguire più volte senza errori, perché
--     crea solo ciò che manca. lib/db.js lo esegue a ogni avvio dell'app.
--     Attenzione: le tabelle già esistenti NON vengono modificate; dopo aver
--     cambiato questo file bisogna cancellare la cartella data/ (il database
--     verrà ricreato da zero al successivo avvio).
-- =====================================================================


-- ---------------------------------------------------------------------
-- UTENTE: account della piattaforma (ascoltatore, artista o amministratore)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS utente (
  id                 INTEGER PRIMARY KEY,
  email              TEXT    NOT NULL UNIQUE,  -- max 100 caratteri, salvata in minuscolo; UNIQUE: due account non possono avere la stessa email
  password_hash      TEXT    NOT NULL,         -- mai la password in chiaro: solo il risultato dell'hash (modulo crypto di Node)
  nome_visualizzato  TEXT    NOT NULL,         -- max 50 caratteri
  data_nascita       INTEGER,                  -- millisecondi (può mancare)
  paese              TEXT,                     -- codice di 2 lettere, es. 'IT'
  avatar_url         TEXT,                     -- percorso dell'immagine in storage/immagini
  ruolo              TEXT    NOT NULL DEFAULT 'ascoltatore'
                     CHECK (ruolo IN ('ascoltatore', 'artista', 'admin')),
  piano              TEXT    NOT NULL DEFAULT 'free'
                     CHECK (piano IN ('free', 'premium')),  -- solo dimostrativo: in Reafy non ci sono pagamenti
  data_registrazione INTEGER NOT NULL,         -- millisecondi
  attivo             INTEGER NOT NULL DEFAULT 1 CHECK (attivo IN (0, 1))  -- 0 = account disattivato o sospeso
);


-- ---------------------------------------------------------------------
-- ARTISTA: profilo pubblico di un artista o di un gruppo
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS artista (
  id           INTEGER PRIMARY KEY,
  nome         TEXT    NOT NULL,               -- max 100 caratteri
  biografia    TEXT,
  immagine_url TEXT,                           -- percorso dell'immagine in storage/immagini
  verificato   INTEGER NOT NULL DEFAULT 0 CHECK (verificato IN (0, 1)),
  -- Relazione 1:1 "gestisce": l'account che amministra questo profilo.
  -- Può mancare (NULL) se il profilo l'ha creato l'amministratore.
  -- UNIQUE: un account gestisce al massimo un profilo artista.
  utente_id    INTEGER UNIQUE REFERENCES utente(id),
  attivo       INTEGER NOT NULL DEFAULT 1 CHECK (attivo IN (0, 1))
);


-- ---------------------------------------------------------------------
-- GENERE: categoria musicale mostrata in "Sfoglia"
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS genere (
  id     INTEGER PRIMARY KEY,
  nome   TEXT    NOT NULL,                     -- max 50 caratteri
  colore TEXT,                                 -- colore della card in "Sfoglia", es. '#E13300'
  attivo INTEGER NOT NULL DEFAULT 1 CHECK (attivo IN (0, 1))
);


-- ---------------------------------------------------------------------
-- ALBUM: pubblicazione di un artista (album, EP o singolo).
-- Ogni brano appartiene a un album, anche quando è un singolo.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS album (
  id            INTEGER PRIMARY KEY,
  titolo        TEXT    NOT NULL,              -- max 150 caratteri
  tipo          TEXT    NOT NULL DEFAULT 'album'
                CHECK (tipo IN ('album', 'singolo', 'ep')),
  data_uscita   INTEGER,                       -- millisecondi
  copertina_url TEXT,                          -- percorso dell'immagine in storage/immagini
  artista_id    INTEGER NOT NULL REFERENCES artista(id),  -- relazione "pubblica": artista principale
  genere_id     INTEGER NOT NULL REFERENCES genere(id),   -- relazione "classifica": il genere è dell'album (in Spotify è dell'artista)
  attivo        INTEGER NOT NULL DEFAULT 1 CHECK (attivo IN (0, 1))
);


-- ---------------------------------------------------------------------
-- BRANO: traccia audio che appartiene a un album
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS brano (
  id             INTEGER PRIMARY KEY,
  titolo         TEXT    NOT NULL,             -- max 150 caratteri
  durata_sec     INTEGER NOT NULL,             -- durata in secondi
  numero_traccia INTEGER NOT NULL,             -- posizione nell'album: 1, 2, 3...
  esplicito      INTEGER NOT NULL DEFAULT 0 CHECK (esplicito IN (0, 1)),
  audio_url      TEXT    NOT NULL,             -- percorso del file MP3 in storage/audio
  -- Dato ridondante: aumenta di 1 a ogni ascolto, così per mostrare il numero
  -- di ascolti non bisogna ricontare ogni volta le righe della tabella ascolto.
  n_ascolti      INTEGER NOT NULL DEFAULT 0,
  album_id       INTEGER NOT NULL REFERENCES album(id),   -- relazione "contiene"
  attivo         INTEGER NOT NULL DEFAULT 1 CHECK (attivo IN (0, 1))
);


-- ---------------------------------------------------------------------
-- PLAYLIST: raccolta ordinata di brani creata da un utente o dalla redazione
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS playlist (
  id              INTEGER PRIMARY KEY,
  nome            TEXT    NOT NULL,            -- max 100 caratteri
  descrizione     TEXT,                        -- max 300 caratteri
  copertina_url   TEXT,                        -- percorso dell'immagine in storage/immagini
  pubblica        INTEGER NOT NULL DEFAULT 1 CHECK (pubblica IN (0, 1)),    -- 1 = visibile anche agli altri utenti
  editoriale      INTEGER NOT NULL DEFAULT 0 CHECK (editoriale IN (0, 1)),  -- 1 = curata dall'amministratore (es. "Top Italia")
  proprietario_id INTEGER NOT NULL REFERENCES utente(id),  -- relazione "possiede"
  data_creazione  INTEGER NOT NULL,            -- millisecondi
  attiva          INTEGER NOT NULL DEFAULT 1 CHECK (attiva IN (0, 1)),
  -- Quando la playlist è stata eliminata (cancellazione logica, attiva = 0):
  -- come in Spotify, si può ripristinare entro 90 giorni. NULL se non è eliminata.
  eliminata_il    INTEGER
);


-- =====================================================================
-- Tabelle delle relazioni molti-a-molti.
-- ON DELETE CASCADE: se si cancella definitivamente una delle due righe
-- collegate (es. una playlist), SQLite cancella da solo anche i collegamenti.
-- =====================================================================

-- Relazione "include": i brani di una playlist, nell'ordine scelto dall'utente
CREATE TABLE IF NOT EXISTS playlist_brano (
  playlist_id   INTEGER NOT NULL REFERENCES playlist(id) ON DELETE CASCADE,
  brano_id      INTEGER NOT NULL REFERENCES brano(id)    ON DELETE CASCADE,
  posizione     INTEGER NOT NULL,              -- ordine nella playlist: 1, 2, 3...
  data_aggiunta INTEGER NOT NULL,              -- millisecondi
  PRIMARY KEY (playlist_id, brano_id),         -- lo stesso brano al massimo una volta per playlist
  UNIQUE (playlist_id, posizione)              -- due brani della stessa playlist non possono avere la stessa posizione
);

-- Relazione "mi piace": i "Brani che ti piacciono" di ogni utente
CREATE TABLE IF NOT EXISTS brano_piaciuto (
  utente_id     INTEGER NOT NULL REFERENCES utente(id) ON DELETE CASCADE,
  brano_id      INTEGER NOT NULL REFERENCES brano(id)  ON DELETE CASCADE,
  data_aggiunta INTEGER NOT NULL,              -- millisecondi
  PRIMARY KEY (utente_id, brano_id)            -- "mi piace" una volta sola per brano
);

-- Relazione "segue" verso gli artisti
CREATE TABLE IF NOT EXISTS segue_artista (
  utente_id  INTEGER NOT NULL REFERENCES utente(id)  ON DELETE CASCADE,
  artista_id INTEGER NOT NULL REFERENCES artista(id) ON DELETE CASCADE,
  data       INTEGER NOT NULL,                 -- millisecondi
  PRIMARY KEY (utente_id, artista_id)
);

-- Relazione "segue" verso le playlist (playlist salvate in libreria)
CREATE TABLE IF NOT EXISTS segue_playlist (
  utente_id   INTEGER NOT NULL REFERENCES utente(id)   ON DELETE CASCADE,
  playlist_id INTEGER NOT NULL REFERENCES playlist(id) ON DELETE CASCADE,
  data        INTEGER NOT NULL,                -- millisecondi
  PRIMARY KEY (utente_id, playlist_id)
);

-- Relazione "ascolta": la cronologia degli ascolti.
-- Ha un id proprio perché lo stesso utente può ascoltare lo stesso brano
-- più volte: la coppia (utente, brano) da sola non basterebbe come chiave.
CREATE TABLE IF NOT EXISTS ascolto (
  id                INTEGER PRIMARY KEY,
  utente_id         INTEGER NOT NULL REFERENCES utente(id) ON DELETE CASCADE,
  brano_id          INTEGER NOT NULL REFERENCES brano(id)  ON DELETE CASCADE,
  data_ora          INTEGER NOT NULL,          -- millisecondi
  -- Un ascolto conta solo dopo 30 secondi (stessa soglia di Spotify)
  secondi_ascoltati INTEGER NOT NULL CHECK (secondi_ascoltati >= 30)
);


-- ---------------------------------------------------------------------
-- SESSIONE: utenti collegati (login fatto a mano).
-- Al login si crea una riga e il suo id viene salvato in un cookie httpOnly;
-- a ogni richiesta si cerca l'id del cookie in questa tabella.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sessione (
  -- Unica eccezione agli id numerici: qui serve un codice casuale e lungo,
  -- impossibile da indovinare (altrimenti chiunque potrebbe fingersi un altro utente)
  id        TEXT    PRIMARY KEY,
  utente_id INTEGER NOT NULL REFERENCES utente(id) ON DELETE CASCADE,
  scadenza  INTEGER NOT NULL                   -- millisecondi: dopo questo istante bisogna rifare il login
);


-- =====================================================================
-- Indici: velocizzano le query che filtrano su queste colonne, come un
-- indice analitico in fondo a un libro. Chiavi primarie e colonne UNIQUE
-- hanno già un indice creato in automatico da SQLite.
-- Per la ricerca testuale (LIKE '%parola%') un indice non servirebbe:
-- con qualche migliaio di righe SQLite la esegue comunque in pochi millisecondi.
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_album_artista         ON album (artista_id);           -- discografia di un artista
CREATE INDEX IF NOT EXISTS idx_album_genere          ON album (genere_id);            -- album di un genere
CREATE INDEX IF NOT EXISTS idx_brano_album           ON brano (album_id);             -- brani di un album
CREATE INDEX IF NOT EXISTS idx_playlist_proprietario ON playlist (proprietario_id);   -- playlist di un utente
CREATE INDEX IF NOT EXISTS idx_ascolto_utente_data   ON ascolto (utente_id, data_ora);  -- cronologia di un utente, in ordine di tempo
