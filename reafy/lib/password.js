// Hash delle password, fatto con il modulo crypto incluso in Node.js (nessuna libreria esterna).
//
// Nel database non si salva mai la password, ma solo il suo "hash": una stringa ricavata
// dalla password con una funzione che non si può invertire. Al login si ricalcola l'hash
// della password inserita e lo si confronta con quello salvato.
//
// Usiamo scrypt, una funzione pensata apposta per le password: è volutamente lenta,
// così chi ruba il database non può provare miliardi di password al secondo.

import crypto from 'node:crypto';

// Crea l'hash da salvare nella colonna utente.password_hash.
// Restituisce una stringa "sale:hash" di 161 caratteri (32 + 1 + 128).
export function creaHash(password) {
  // Il "sale" è un valore casuale diverso per ogni utente: due utenti con la stessa
  // password avranno comunque hash diversi
  const sale = crypto.randomBytes(16).toString('hex');
  // scryptSync calcola 64 byte di hash a partire da password e sale
  const hash = crypto.scryptSync(password, sale, 64).toString('hex');
  return `${sale}:${hash}`;
}

// Controlla se una password corrisponde all'hash salvato: restituisce true o false
export function verificaPassword(password, hashSalvato) {
  // separa il sale dall'hash ("sale:hash")
  const [sale, hash] = hashSalvato.split(':');
  // ricalcola l'hash della password inserita usando lo stesso sale
  const hashCalcolato = crypto.scryptSync(password, sale, 64);
  // timingSafeEqual confronta i due hash impiegando sempre lo stesso tempo,
  // così un attaccante non può capire dai tempi di risposta quanti byte coincidono
  return crypto.timingSafeEqual(hashCalcolato, Buffer.from(hash, 'hex'));
}
