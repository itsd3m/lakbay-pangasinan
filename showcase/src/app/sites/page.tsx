import type { Metadata } from 'next';
import { Eyebrow, Heading, Text } from '@/components/atoms';
import { HeritageExplorer } from '@/components/organisms';
import { getAllSites, toCard } from '@/lib/sites';
import styles from './sites.module.css';

export const metadata: Metadata = {
  title: 'Heritage Sites',
  description:
    'Search and filter Pangasinan’s natural, historical and religious heritage sites — the Hundred Islands, Cape Bolinao Lighthouse, Manaoag Church and more.',
  alternates: { canonical: './' },
};

export default function SitesPage() {
  const sites = getAllSites().map(toCard);
  return (
    <>
      <header className={styles.header}>
        <div className="container">
          <Eyebrow>Heritage directory</Eyebrow>
          <Heading level={1} size="3xl">
            Heritage sites of Pangasinan
          </Heading>
          <Text size="lg">Search by name, town or category, or filter by what you’d like to see.</Text>
        </div>
      </header>
      <div className="container">
        <HeritageExplorer sites={sites} />
      </div>
    </>
  );
}
