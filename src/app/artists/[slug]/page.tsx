import Link from "next/link";
import { notFound } from "next/navigation";
import { artists, portraitSources } from "../../artists";
import styles from "../../artist-archive.module.css";

export function generateStaticParams() {
  return artists.map(({ slug }) => ({ slug }));
}

export default async function ArtistProfile({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = artists.findIndex(artist => artist.slug === slug);
  if (index < 0) notFound();

  const artist = artists[index];
  const previous = artists[(index - 1 + artists.length) % artists.length];
  const next = artists[(index + 1) % artists.length];

  return (
    <main className={styles.profile}>
      <div className={styles.profileInner}>
        <Link href={`/home#portrait-${slug}`} className={styles.profileBack}>← Самбар руу буцах</Link>
        <article className={styles.profileFile}>
          <div className={styles.profilePrint}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={artist.image} srcSet={portraitSources(artist, [420, 720, 960])}
              sizes="(max-width: 680px) 90vw, 450px" alt={artist.name}
              width={720} height={720} fetchPriority="high" />
          </div>
          <div>
            <p>HAR MAF · {artist.role === "Artist" ? "Уран бүтээлч" : "Продюсер"}</p>
            <h1>{artist.name}</h1>
          </div>
        </article>
        <nav className={styles.profileNav} aria-label="Уран бүтээлчдийн хуудас">
          <Link href={`/artists/${previous.slug}`}>← {previous.name}</Link>
          <Link href={`/artists/${next.slug}`}>{next.name} →</Link>
        </nav>
      </div>
    </main>
  );
}
