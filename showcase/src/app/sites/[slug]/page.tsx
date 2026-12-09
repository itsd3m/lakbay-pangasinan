import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button, Eyebrow, Heading, HeritageImage, Icon, Text, type IconName } from '@/components/atoms';
import { HeritageGrid } from '@/components/organisms';
import { asset } from '@/lib/site';
import { categoryLabel, getAllSites, getRelatedSites, getSite, getSiteImage, toCard } from '@/lib/sites';
import styles from './detail.module.css';

interface Params {
  params: { slug: string };
}

/** SSG: one HTML page per heritage site is generated at build time. */
export function generateStaticParams() {
  return getAllSites().map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false; // any other slug is a 404

export function generateMetadata({ params }: Params): Metadata {
  const site = getSite(params.slug);
  if (!site) return {};
  const image = getSiteImage(site.slug);
  return {
    title: `${site.name}, ${site.town}`,
    description: site.summary,
    alternates: { canonical: './' },
    openGraph: {
      title: site.name,
      description: site.summary,
      images: image ? [{ url: asset(`/images/sites/${site.slug}-1200.webp`), alt: site.imageAlt }] : undefined,
    },
  };
}

export default function SiteDetailPage({ params }: Params) {
  const site = getSite(params.slug);
  if (!site) notFound();
  const image = getSiteImage(site.slug);
  const related = getRelatedSites(site).map(toCard);

  const facts: { icon: IconName; label: string; value?: string }[] = [
    { icon: 'navigation', label: 'Getting there', value: site.gettingThere },
    { icon: 'clock', label: 'Opening hours', value: site.openingHours },
    { icon: 'ticket', label: 'Entrance fee', value: site.entranceFee },
    { icon: 'sun', label: 'Best time to visit', value: site.bestTimeToVisit },
  ];
  const mapUrl =
    site.latitude !== undefined && site.longitude !== undefined
      ? `https://www.google.com/maps/search/?api=1&query=${site.latitude},${site.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, ${site.town}, Pangasinan`)}`;

  return (
    <article>
      <div className="container">
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <ol>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/sites/">Heritage Sites</Link></li>
            <li aria-current="page">{site.name}</li>
          </ol>
        </nav>

        <header className={styles.header}>
          <Eyebrow>{categoryLabel(site.category)} heritage</Eyebrow>
          <Heading level={1} size="3xl">
            {site.name}
          </Heading>
          <p className={styles.location}>
            <Icon name="mapPin" size={18} />
            {site.address ?? `${site.town}, Pangasinan`}
          </p>
        </header>

        <figure className={styles.figure}>
          <HeritageImage slug={site.slug} alt={site.imageAlt} sizes="(min-width: 72rem) 68rem, 100vw" ratio="16/9" priority className={styles.photo} />
          {image && (
            <figcaption className={styles.credit}>
              {image.creditUrl ? <a href={image.creditUrl}>{image.credit}</a> : image.credit}
            </figcaption>
          )}
        </figure>

        <div className={styles.layout}>
          <div className={styles.story}>
            <Heading level={2} size="2xl">
              The story
            </Heading>
            <Text size="lg" className={styles.lead}>
              {site.summary}
            </Text>
            {site.story.split('\n\n').map((p, i) => (
              <Text key={i}>{p}</Text>
            ))}
            {site.tips.length > 0 && (
              <>
                <Heading level={2} size="xl" className={styles.tipsTitle}>
                  Tips for visitors
                </Heading>
                <ul className={styles.tips}>
                  {site.tips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <aside className={styles.facts} aria-labelledby="facts-title">
            <Heading level={2} size="lg" font="sans" id="facts-title">
              Plan your visit
            </Heading>
            <dl className={styles.factList}>
              {facts
                .filter((f) => f.value)
                .map((f) => (
                  <div key={f.label} className={styles.fact}>
                    <dt>
                      <Icon name={f.icon} size={18} />
                      {f.label}
                    </dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
            </dl>
            <Button href={mapUrl} external iconLeft="mapPin" fullWidth>
              Open in Google Maps
            </Button>
          </aside>
        </div>
      </div>

      <section className={`section container ${styles.related}`} aria-labelledby="related-title">
        <Heading level={2} size="2xl" id="related-title">
          You might also like
        </Heading>
        <HeritageGrid sites={related} label="Related heritage sites" />
      </section>
    </article>
  );
}
