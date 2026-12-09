import Link from 'next/link';
import { Button, Eyebrow, Heading, HeritageImage, Icon, Text } from '@/components/atoms';
import { SearchForm } from '@/components/molecules';
import { HeritageGrid } from '@/components/organisms';
import { CATEGORIES, getAllSites, getFeaturedSites, getSiteImage, toCard } from '@/lib/sites';
import styles from './home.module.css';

const CATEGORY_ICONS = { NATURAL: 'palmtree', HISTORICAL: 'landmark', RELIGIOUS: 'church' } as const;

export default function HomePage() {
  const all = getAllSites();
  // Featured sites first, topped up to four so the featured layout (1 wide + 3) fills complete rows.
  const featuredSites = getFeaturedSites();
  // Fillers prefer sites that have a photo.
  const fillers = all.filter((s) => !s.isFeatured).sort((a, b) => Number(!!getSiteImage(b.slug)) - Number(!!getSiteImage(a.slug)));
  const featured = [...featuredSites, ...fillers].slice(0, Math.max(4, featuredSites.length)).map(toCard);

  return (
    <>
      <section className={styles.hero} aria-labelledby="hero-title">
        <HeritageImage
          slug="hundred-islands-national-park"
          alt=""
          sizes="100vw"
          ratio="16/9"
          priority
          className={styles.heroImage}
        />
        <div className={`container ${styles.heroContent}`}>
          <Eyebrow tone="inverse">Pangasinan Heritage Digital Showcase</Eyebrow>
          <Heading level={1} tone="inverse" id="hero-title">
            Islands, lighthouses and centuries-old churches
          </Heading>
          <Text size="lg" tone="inverse">
            Explore {all.length} heritage sites across Pangasinan — from the Hundred Islands of Alaminos to the Cape
            Bolinao Lighthouse and the springs of Balungao.
          </Text>
          <div className={styles.heroSearch}>
            <SearchForm hideLabel size="lg" />
          </div>
        </div>
      </section>

      <section className="section container" aria-labelledby="featured-title">
        <div className={styles.sectionHead}>
          <div>
            <Eyebrow>Start here</Eyebrow>
            <Heading level={2} id="featured-title">
              Featured heritage sites
            </Heading>
          </div>
          <Button href="/sites/" variant="secondary" iconRight="arrowRight">
            See all {all.length} sites
          </Button>
        </div>
        <HeritageGrid sites={featured} layout="featured" label="Featured heritage sites" />
      </section>

      <section className={styles.categories} aria-labelledby="categories-title">
        <div className="section container">
          <Eyebrow>Explore by interest</Eyebrow>
          <Heading level={2} id="categories-title">
            Three ways to see Pangasinan
          </Heading>
          <ul className={styles.categoryList}>
            {CATEGORIES.map((c) => (
              <li key={c.value}>
                <Link href={`/sites/?category=${c.value}`} className={styles.categoryLink} data-category={c.value}>
                  <span className={styles.categoryIcon}>
                    <Icon name={CATEGORY_ICONS[c.value]} size={26} />
                  </span>
                  <span>
                    <span className={styles.categoryName}>{c.label}</span>
                    <span className={styles.categoryDesc}>
                      {c.description} · {all.filter((s) => s.category === c.value).length} sites
                    </span>
                  </span>
                  <Icon name="chevronRight" size={20} className={styles.categoryArrow} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section container" aria-labelledby="travel-title">
        <div className={styles.travel}>
          <div>
            <Eyebrow>Before you go</Eyebrow>
            <Heading level={2} size="2xl" id="travel-title">
              Travel light, travel kind
            </Heading>
          </div>
          <ul className={styles.tips}>
            <li>
              <Icon name="sun" />
              <span>The dry season, roughly November to May, is the easiest time for islands and beaches.</span>
            </li>
            <li>
              <Icon name="ticket" />
              <span>Fees and opening hours change — confirm them with each town’s tourism office before you travel.</span>
            </li>
            <li>
              <Icon name="church" />
              <span>Churches are places of worship: dress modestly and keep quiet during Mass.</span>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
