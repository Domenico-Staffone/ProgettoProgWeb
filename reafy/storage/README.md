# storage/

Qui l'applicazione salva i file caricati, al posto di un servizio esterno (come MinIO o S3):

- `audio/` – i file MP3 dei brani
- `immagini/` – copertine di album e playlist, foto degli artisti e avatar degli utenti

Nel database si salva solo il percorso del file (colonne `audio_url`, `copertina_url`, `immagine_url`, `avatar_url`), non il file stesso: i file multimediali pesano molto più del database (circa 50 volte al quinto anno, secondo la stima dimensionale).

I file `.gitkeep` sono vuoti: servono solo a far salvare a Git le due cartelle, che altrimenti sarebbero ignorate perché vuote.

Usare solo brani con licenza libera (ad esempio Creative Commons).
