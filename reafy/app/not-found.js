// Pagina 404: Next.js la mostra quando l'indirizzo non esiste, oppure quando una pagina
// chiama notFound() (ad esempio /album/9999, o un album ritirato dal catalogo).
// Viene inserita nel layout, quindi barra laterale e player restano visibili.

import Link from 'next/link';

export default function NonTrovata() {
  return (
    <section>
      <h1>Pagina non trovata</h1>
      <p>Il contenuto che cerchi non esiste o non è più disponibile.</p>
      <p>
        <Link href="/">Torna alla home</Link>
      </p>
    </section>
  );
}
