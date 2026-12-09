import type { Metadata } from 'next';
import Link from 'next/link';
import { Button, Eyebrow, Heading, Text } from '@/components/atoms';
import { SITE } from '@/lib/site';
import { getAllSites, getSiteImage } from '@/lib/sites';
import styles from './about.module.css';

export const metadata: Metadata = {
  title: 'About',
  description: 'About the Pangasinan Heritage Digital Showcase: why it was built, how it stays fast and accessible, and photo credits.',
  alternates: { canonical: './' },
};

export default function AboutPage() {
  const credits = getAllSites()
    .map((s) => ({ site: s, image: getSiteImage(s.slug) }))
    .filter((x) => x.image);

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <Eyebrow>About the project</Eyebrow>
        <Heading level={1} size="3xl">
          A heritage guide that works on any phone
        </Heading>
        <Text size="lg">
          The {SITE.title} helps tourists and locals discover the province’s most iconic places — the Hundred Islands of
          Alaminos, the Cape Bolinao Lighthouse, Balungao and more — even on a slow mobile connection.
        </Text>
      </header>

      <section className={styles.block} aria-labelledby="how-title">
        <Heading level={2} size="2xl" id="how-title">
          How it is built
        </Heading>
        <ul className={styles.list}>
          <li>
            <strong>Static pages.</strong> Every page is generated ahead of time with Next.js 14 (Static Site Generation) and
            served from GitHub Pages — no server or database to wait for.
          </li>
          <li>
            <strong>Light on data.</strong> Photos are resized into three widths and served as WebP; your phone downloads
            only the size it needs, and photos below the fold load as you scroll.
          </li>
          <li>
            <strong>Mobile first.</strong> Layouts start from a phone screen and expand for tablets and desktops.
          </li>
          <li>
            <strong>Accessible.</strong> Designed to WCAG 2.1 AA: readable contrast, keyboard navigation with visible focus,
            a skip link, real headings and labels, and 44-pixel touch targets.
          </li>
          <li>
            <strong>Modular.</strong> The interface is a library of reusable components organised with Atomic Design (atoms,
            molecules and organisms). See the <Link href="/design-system/">design system</Link>.
          </li>
        </ul>
      </section>

      <section className={styles.block} aria-labelledby="accuracy-title">
        <Heading level={2} size="2xl" id="accuracy-title">
          About the information
        </Heading>
        <Text>
          Site descriptions are based on publicly available sources such as Wikipedia (checked December 2026). Entrance fees,
          opening hours and boat schedules change often, so please confirm them with the local tourism office before you
          travel.
        </Text>
      </section>

      <section className={styles.block} aria-labelledby="credits-title">
        <Heading level={2} size="2xl" id="credits-title">
          Photo credits
        </Heading>
        {credits.length > 0 ? (
          <ul className={styles.credits}>
            {credits.map(({ site, image }) => (
              <li key={site.slug}>
                <strong>{site.name}</strong> —{' '}
                {image!.creditUrl ? <a href={image!.creditUrl}>{image!.credit}</a> : image!.credit}
              </li>
            ))}
          </ul>
        ) : (
          <Text tone="muted">Photos are being added.</Text>
        )}
        <Text size="sm" tone="muted">
          Photos come from Wikimedia Commons under free licences. Icons adapted from Lucide (ISC licence). Fonts: Plus
          Jakarta Sans and Fraunces (SIL Open Font License).
        </Text>
      </section>

      <div className={styles.actions}>
        <Button href="/sites/" iconRight="arrowRight">
          Browse heritage sites
        </Button>
        <Button href={SITE.repo} external variant="secondary">
          View the source code
        </Button>
      </div>
    </div>
  );
}
