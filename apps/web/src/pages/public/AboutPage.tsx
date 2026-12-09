import { ArrowRight, BookOpen, Compass, Heart, MessageCircleQuestion, Route, Search, ShieldCheck, Smartphone, SlidersHorizontal } from 'lucide-react';
import { pad2, SITE_CATEGORIES } from '@ph/shared';
import { Eyebrow } from '../../components/brand/Brand';
import { PageHero } from '../../components/brand/PageHero';
import { ButtonLink } from '../../components/ui/Button';
import { useSites } from '../../lib/queries';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

const PRINCIPLES = [
  {
    icon: Compass,
    title: 'Find it fast',
    text: 'Type a town, pick a category, and open any place in Google Maps with one tap.',
  },
  {
    icon: BookOpen,
    title: 'Know the story',
    text: 'A short summary when you are browsing, the full history when you want to slow down.',
  },
  {
    icon: ShieldCheck,
    title: 'Travel kindly',
    text: 'Checked facts, credited photographers, and reminders to respect each place and its rules.',
  },
];

const FEATURES = [
  { icon: Search, title: 'Search', text: 'Find a site by name or town' },
  { icon: SlidersHorizontal, title: 'Filter', text: 'Historical, religious or natural' },
  { icon: BookOpen, title: 'Stories', text: 'History and context for each place' },
  { icon: Heart, title: 'Favorites', text: 'Save places on your device' },
  { icon: Route, title: 'Trip planner', text: 'Order stops and open the route' },
  { icon: MessageCircleQuestion, title: 'Ask us', text: 'Send questions to our team' },
];

export function AboutPage() {
  useDocumentTitle('About');
  const sites = useSites();

  const stats = [
    { value: sites.data ? pad2(sites.data.length) : '··', label: 'Destinations' },
    { value: pad2(SITE_CATEGORIES.length), label: 'Categories' },
    { value: '02', label: 'Platforms: web & mobile' },
    { value: 'AA', label: 'Accessibility goal' },
  ];

  return (
    <div className="bg-white">
      <PageHero
        eyebrow="About Lakbay Pangasinan"
        lead="Made here,"
        accent="for visitors."
        description="Lakbay means journey. This guide is our way of showing you around the province we call home, on the web and in an app for Android and iOS."
      />

      {/* Statement */}
      <section className="container-narrow relative z-10 -mt-12">
        <figure className="rounded-3xl bg-white px-6 py-10 text-center shadow-float ring-1 ring-line sm:px-14 sm:py-12">
          <span className="font-serif text-6xl leading-none text-brand-bright" aria-hidden>
            &ldquo;
          </span>
          <blockquote className="mx-auto -mt-4 max-w-3xl font-serif text-[24px] leading-snug text-ink sm:text-[30px]">
            Show people around the way you would show a friend: the places you&rsquo;re proud of, the stories behind
            them, and honest tips for getting there.
          </blockquote>
          <figcaption className="mt-5 text-xs font-extrabold uppercase tracking-[0.18em] text-gold-text">
            Why we made Lakbay
          </figcaption>
        </figure>
      </section>

      {/* Principles */}
      <section className="container-narrow py-20" aria-labelledby="principles-title">
        <Eyebrow>How we do it</Eyebrow>
        <h2 id="principles-title" className="display mt-3 text-3xl sm:text-4xl">
          What you can count on
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {PRINCIPLES.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative rounded-2xl border border-line bg-canvas/60 p-6">
              <span className="absolute top-5 right-6 font-serif text-4xl font-semibold text-brand-soft italic" aria-hidden>
                0{i + 1}
              </span>
              <span className="grid size-11 place-items-center rounded-xl bg-brand text-gold-light">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-extrabold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-body">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Numbers */}
      <section className="bg-brand" aria-label="At a glance">
        <dl className="container-narrow grid grid-cols-2 gap-y-8 py-12 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} className={i > 0 ? 'lg:border-l lg:border-white/15 lg:pl-8' : ''}>
              <dd className="font-serif text-5xl font-semibold text-gold-light italic">{s.value}</dd>
              <dt className="mt-1 text-sm font-semibold text-white/75">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Features */}
      <section className="container-narrow py-20" aria-labelledby="features-title">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-start">
          <div>
            <Eyebrow>In the guide</Eyebrow>
            <h2 id="features-title" className="display mt-3 text-3xl sm:text-4xl">
              Everything for a day out
            </h2>
            <p className="mt-3 text-body">
              The same features on the website and in the mobile app, backed by one shared database kept up to date by our
              team.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/sites">
                See destinations <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink to="/plan" variant="outline">
                Plan a visit
              </ButtonLink>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-muted">
              <Smartphone className="size-4 text-gold-text" aria-hidden /> Also available as an app for Android and iOS.
            </p>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4 bg-white p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-text">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-extrabold text-ink">{title}</span>
                  <span className="block text-sm text-body">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-canvas" aria-labelledby="credits-title">
        <div className="container-narrow py-10">
          <h2 id="credits-title" className="text-base font-extrabold">
            Sources and photo credits
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-body">
            Site stories draw on public references about each place. Photos are credited on each story; openly licensed
            images come from Wikimedia Commons and are used under their stated licenses. Fees and schedules change, so
            please confirm with local tourism offices before you travel.
          </p>
        </div>
      </section>
    </div>
  );
}
