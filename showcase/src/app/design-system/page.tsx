import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  Button,
  ColorSwatch,
  colorGroups,
  Eyebrow,
  Heading,
  HeritageImage,
  Icon,
  Logo,
  Text,
  type IconName,
} from '@/components/atoms';
import { icons } from '@/components/atoms/Icon/icons';
import { HeritageCard, NavItem, SearchForm } from '@/components/molecules';
import { HeritageGrid } from '@/components/organisms';
import { getAllSites, getFeaturedSites, toCard } from '@/lib/sites';
import { CategoryFilterDemo } from './CategoryFilterDemo';
import styles from './ds.module.css';

export const metadata: Metadata = {
  title: 'Design System',
  description: 'The Atomic Design component library behind the Pangasinan Heritage Digital Showcase.',
  robots: { index: false },
};

/** One documented component on this page. The id is used for deep links and screenshots. */
function Specimen({ id, level, title, file, children }: { id: string; level: string; title: string; file: string; children: ReactNode }) {
  return (
    <section id={id} className={styles.specimen} aria-labelledby={`${id}-title`}>
      <div className={styles.specimenHead}>
        <Eyebrow>{level}</Eyebrow>
        <Heading level={3} size="xl" font="sans" id={`${id}-title`}>
          {title}
        </Heading>
        <code className={styles.file}>{file}</code>
      </div>
      <div className={styles.preview} data-preview={id}>
        {children}
      </div>
    </section>
  );
}

export default function DesignSystemPage() {
  const all = getAllSites().map(toCard);
  const sample = all[0];
  const featured = getFeaturedSites().map(toCard);

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.intro}>
        <Eyebrow>Component library</Eyebrow>
        <Heading level={1} size="3xl">
          Design system
        </Heading>
        <Text size="lg">
          Every interface element of the showcase, organised with Brad Frost’s Atomic Design: atoms combine into molecules,
          molecules into organisms, and organisms into the page templates in <code>src/app</code>.
        </Text>
        <nav aria-label="Design system sections" className={styles.toc}>
          <a href="#atoms">Atoms</a>
          <a href="#molecules">Molecules</a>
          <a href="#organisms">Organisms</a>
        </nav>
      </header>

      <section aria-labelledby="atoms" className={styles.level}>
        <Heading level={2} size="2xl" id="atoms">
          Atoms
        </Heading>

        <Specimen id="atom-color-tokens" level="Atom" title="Color tokens" file="src/styles/tokens.css · atoms/ColorTokens">
          {colorGroups.map((g) => (
            <div key={g.title} className={styles.swatchGroup}>
              <h4 className={styles.groupTitle}>{g.title}</h4>
              <div className={styles.swatches}>
                {g.tokens.map((t) => (
                  <ColorSwatch key={t.cssVar} token={t} />
                ))}
              </div>
            </div>
          ))}
        </Specimen>

        <Specimen id="atom-typography" level="Atom" title="Typography" file="atoms/Typography">
          <div className={styles.stack}>
            <Eyebrow>Eyebrow · featured</Eyebrow>
            <Heading level={4} size="display">Display — Hundred Islands</Heading>
            <Heading level={4} size="3xl">3XL — Cape Bolinao Lighthouse</Heading>
            <Heading level={4} size="2xl">2XL — Manaoag Church</Heading>
            <Heading level={4} size="xl" font="sans">XL sans — Plan your visit</Heading>
            <Text size="lg">Large text — introductions and lead paragraphs.</Text>
            <Text>Body text — the default size for reading, 16px with a 1.6 line height.</Text>
            <Text size="sm" tone="muted">Small muted text — captions and metadata.</Text>
          </div>
        </Specimen>

        <Specimen id="atom-button" level="Atom" title="Button" file="atoms/Button">
          <div className={styles.row}>
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button iconLeft="search">With icon</Button>
            <Button size="lg" iconRight="arrowRight">Large</Button>
          </div>
          <div className={`${styles.row} ${styles.dark}`}>
            <Button variant="inverse">Inverse (on photos)</Button>
          </div>
          <div className={styles.narrow}>
            <Button fullWidth iconLeft="mapPin">Full width</Button>
          </div>
        </Specimen>

        <Specimen id="atom-icon" level="Atom" title="Icon" file="atoms/Icon">
          <ul className={styles.icons}>
            {(Object.keys(icons) as IconName[]).map((name) => (
              <li key={name}>
                <Icon name={name} size={24} />
                <code>{name}</code>
              </li>
            ))}
          </ul>
        </Specimen>

        <Specimen id="atom-image" level="Atom" title="Image (HeritageImage)" file="atoms/HeritageImage">
          <div className={styles.images}>
            <div>
              <HeritageImage slug={sample.slug} alt={sample.imageAlt} sizes="20rem" ratio="4/3" />
              <Text size="sm" tone="muted">4:3 — cards</Text>
            </div>
            <div>
              <HeritageImage slug="cape-bolinao-lighthouse" alt="Cape Bolinao Lighthouse" sizes="20rem" ratio="16/9" />
              <Text size="sm" tone="muted">16:9 — detail pages, hero</Text>
            </div>
            <div>
              <HeritageImage slug="no-photo-example" alt="Placeholder when a site has no photo" sizes="20rem" ratio="4/3" />
              <Text size="sm" tone="muted">Fallback — no photo yet</Text>
            </div>
          </div>
        </Specimen>

        <Specimen id="atom-logo" level="Atom" title="Logo" file="atoms/Logo">
          <div className={styles.row}>
            <Logo />
            <div className={styles.dark}>
              <Logo tone="inverse" />
            </div>
          </div>
        </Specimen>
      </section>

      <section aria-labelledby="molecules" className={styles.level}>
        <Heading level={2} size="2xl" id="molecules">
          Molecules
        </Heading>

        <Specimen id="molecule-heritage-card" level="Molecule" title="Heritage Card" file="molecules/HeritageCard">
          <div className={styles.cards}>
            <div className={styles.cardNarrow}>
              <HeritageCard site={sample} headingLevel={3} imageSizes="20rem" />
            </div>
            <div className={styles.cardWide}>
              <HeritageCard site={all[1]} headingLevel={3} imageSizes="24rem" />
            </div>
          </div>
          <Text size="sm" tone="muted">
            Same component: stacked in a narrow container (left), side by side once its container is at least 36rem wide (right).
          </Text>
        </Specimen>

        <Specimen id="molecule-search-form" level="Molecule" title="Search Form" file="molecules/SearchForm">
          <div className={styles.searches}>
            <div className={styles.narrow}>
              <SearchForm label="Narrow container (stacked)" />
            </div>
            <div>
              <SearchForm label="Wide container (inline)" />
            </div>
          </div>
        </Specimen>

        <Specimen id="molecule-nav-item" level="Molecule" title="Navigation Item" file="molecules/NavItem">
          <div className={styles.navDemo}>
            <div>
              <Text size="sm" tone="muted">Bar (desktop header) — the current page is underlined</Text>
              <ul className={styles.navBar}>
                <NavItem href="/" label="Home" />
                <NavItem href="/design-system/" label="Current page" />
                <NavItem href="/about/" label="About" />
              </ul>
            </div>
            <div className={styles.narrow}>
              <Text size="sm" tone="muted">Menu (mobile) — large rows with icons</Text>
              <ul className={styles.navMenu}>
                <NavItem href="/" label="Home" icon="compass" variant="menu" />
                <NavItem href="/design-system/" label="Current page" icon="landmark" variant="menu" />
                <NavItem href="/about/" label="About" icon="info" variant="menu" />
              </ul>
            </div>
          </div>
        </Specimen>

        <Specimen id="molecule-category-filter" level="Molecule" title="Category Filter" file="molecules/CategoryFilter">
          <CategoryFilterDemo />
        </Specimen>
      </section>

      <section aria-labelledby="organisms" className={styles.level}>
        <Heading level={2} size="2xl" id="organisms">
          Organisms
        </Heading>

        <Specimen id="organism-heritage-grid" level="Organism" title="Heritage Grid" file="organisms/HeritageGrid">
          <HeritageGrid sites={featured} layout="featured" label="Example heritage grid" />
        </Specimen>

        <Specimen id="organism-header-navigation" level="Organism" title="Header Navigation" file="organisms/HeaderNavigation">
          <Text>
            The live header at the top of this page. Resize the window below 768px (48rem) to see it switch to the menu
            button; open it with Enter or Space and close it with Escape.
          </Text>
        </Specimen>

        <Specimen id="organism-heritage-explorer" level="Organism" title="Heritage Explorer" file="organisms/HeritageExplorer">
          <Text>
            Search form + category filter + heritage grid, used on the <Link href="/sites/">Heritage Sites</Link> page.
          </Text>
        </Specimen>

        <Specimen id="organism-site-footer" level="Organism" title="Site Footer" file="organisms/SiteFooter">
          <Text>The footer at the bottom of every page.</Text>
        </Specimen>
      </section>
    </div>
  );
}
