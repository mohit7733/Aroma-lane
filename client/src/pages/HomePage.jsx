import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { inr } from '../lib/api';
import ProductCard from '../components/ProductCard';
import ScrollAtmosphere from '../components/ScrollAtmosphere';
import Seo from '../components/Seo';
import { Button, SectionHeading, Spinner } from '../components/ui';
import useLuxuryHomeMotion from '../hooks/useLuxuryHomeMotion';

export default function HomePage() {
  const rootRef = useRef(null);
  const [data, setData] = useState(null);
  const [slide, setSlide] = useState(0);

  useLuxuryHomeMotion(rootRef, Boolean(data && !data.error));

  useEffect(() => {
    let alive = true;
    api
      .get('/cms/home')
      .then((r) => {
        if (alive) setData(r.data);
      })
      .catch(() => {
        if (alive) setData({ error: true });
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!data?.banners?.length) return;
    const heroes = data.banners.filter((b) => b.placement === 'hero');
    if (heroes.length < 2) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % heroes.length), 7000);
    return () => clearInterval(t);
  }, [data]);

  if (!data) return <Spinner />;
  if (data.error) {
    return (
      <div className="container-pad py-20 text-center">
        <p>Could not load the storefront. Is the API running on port 5000?</p>
      </div>
    );
  }

  const heroes = (data.banners || []).filter((b) => b.placement === 'hero');
  const hero = heroes[slide] || heroes[0];
  const promo = data.banners.find((b) => b.placement === 'promo');
  const copy = data.content?.home || {};
  const trustItems = data.content?.trustItems?.length
    ? data.content.trustItems
    : ['Authentic sealed bottles', 'Honest decants', 'Free shipping above ₹999'];
  const shopName = data.content?.storeName || 'AROMA LANE';
  const arabic = data.content?.arabicLine || 'عطور فاخرة';
  const giftPool = [
    ...(data.giftSets || []),
    ...(data.featured || []),
    ...(data.bestsellers || []),
  ];
  const gifts = giftPool.filter((p, i, arr) => p?.id && arr.findIndex((x) => x.id === p.id) === i).slice(0, 3);
  const styleTiles = (data.featuredCollections || []).slice(0, 3);
  const notes = data.scentFamilies || [];

  return (
    <div ref={rootRef} className="lux-home relative">
      <Seo title="Premium Perfumes & Decants" description="Shop AROMA LANE for authentic perfumes, decants, and gift sets." />

      {hero && (
        <section className="relative min-h-[92vh] overflow-hidden bg-[#171412]" data-lux="hero">
          <div className="absolute inset-0 overflow-hidden">
            <img
              key={hero._id || slide}
              src={hero.image}
              alt=""
              data-lux="hero-media"
              className="absolute inset-0 h-[120%] w-full object-cover will-change-transform"
            />
          </div>
          <div
            data-lux="hero-veil"
            className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />
          <ScrollAtmosphere />
          <div className="container-pad relative z-[2] flex min-h-[92vh] flex-col justify-end pb-16 pt-32 md:pb-24">
            <div className="max-w-2xl text-white" data-lux="hero-copy">
              <p className="mb-2 text-left">
                <span className="font-arabic inline-block text-3xl leading-none text-[#e4c98a]" dir="rtl" lang="ar">
                  {arabic}
                </span>
              </p>
              <p className="mb-4 text-[11px] uppercase tracking-[0.42em] text-secondary">{shopName}</p>
              <h1 className="font-display text-5xl leading-[0.95] md:text-7xl lg:text-8xl">{hero.title}</h1>
              <p className="mt-5 max-w-lg text-base text-white/75 md:text-lg">{hero.subtitle}</p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link to={hero.href || '/collections/bestsellers'}>
                  <Button variant="secondary" className="min-w-40 px-8 py-3">
                    {hero.ctaLabel || 'Shop now'}
                  </Button>
                </Link>
                <Link
                  to={copy.heroSecondary?.href || '/collections/gift-sets'}
                  className="text-sm uppercase tracking-[0.2em] text-white/80 underline-offset-4 hover:text-white hover:underline"
                >
                  {copy.heroSecondary?.label || 'Explore gifts'}
                </Link>
              </div>
            </div>
            {heroes.length > 1 && (
              <div className="mt-10 flex gap-2">
                {heroes.map((h, i) => (
                  <button
                    key={h._id || i}
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => setSlide(i)}
                    className={`h-1 transition-all ${i === slide ? 'w-10 bg-secondary' : 'w-5 bg-white/35 hover:bg-white/60'}`}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="lux-scroll-hint pointer-events-none absolute bottom-6 left-1/2 z-[2] -translate-x-1/2 text-[10px] uppercase tracking-[0.35em] text-white/45">
            Scroll
          </div>
        </section>
      )}

      <section className="border-b border-border bg-surface/60 py-8" data-lux="section">
        <div className="container-pad flex gap-6 overflow-x-auto pb-1 md:justify-center md:gap-10" data-lux="stories">
          {(data.stories || []).map((s) => (
            <Link key={s._id} to={s.href} className="group min-w-[88px] text-center">
              <div className="mx-auto h-[88px] w-[88px] overflow-hidden rounded-full border border-secondary/40 p-[3px] transition group-hover:border-secondary">
                <img
                  src={s.image}
                  alt={s.title}
                  className="h-full w-full rounded-full object-cover transition duration-700 group-hover:scale-110"
                />
              </div>
              <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-muted transition group-hover:text-text">{s.title}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="overflow-hidden border-y border-[#c6a15b]/50 bg-[#0e0c0a] py-3.5 text-[#f6f1e7]">
        <div className="marquee-track flex w-max gap-14 whitespace-nowrap px-4 text-[11px] uppercase tracking-[0.22em] text-white/70">
          {[...trustItems, ...trustItems].map((item, i) => (
            <span key={i} className="inline-flex items-center gap-14">
              <span className="text-secondary">✦</span> {item}
            </span>
          ))}
        </div>
      </section>

      <section className="container-pad py-16 md:py-24" data-lux="section">
        <SectionHeading
          eyebrow={copy.gifts?.eyebrow || 'Gifting'}
          title={copy.gifts?.title || 'Gifts that smell like celebration'}
          subtitle={copy.gifts?.subtitle}
          action={
            <Link to={copy.gifts?.href || '/collections/gift-sets'} className="text-sm uppercase tracking-[0.16em] text-secondary">
              {copy.gifts?.cta || 'View all gifts →'}
            </Link>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-lux="stagger">
          {gifts.slice(0, 3).map((p) => (
            <Link key={p.id} to={`/products/${p.slug}`} className="group relative overflow-hidden bg-[#efe8dc]">
              <div className="aspect-[4/5] overflow-hidden" data-lux="clip">
                <img
                  src={p.images?.[0]?.url}
                  alt={p.name}
                  data-lux="parallax"
                  data-speed="12"
                  className="h-[118%] w-full object-cover will-change-transform"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 text-white">
                <p className="text-[10px] uppercase tracking-[0.2em] text-secondary">{p.brand?.name}</p>
                <p className="mt-1 font-display text-2xl">{p.name}</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-sm">{inr(p.fromPrice)}</span>
                  <span className="border border-white/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] transition group-hover:border-secondary group-hover:bg-secondary">
                    Shop set
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#0e0c0a] py-16 text-[#f6f1e7] md:py-24" data-lux="section">
        <div className="container-pad">
          <SectionHeading
            eyebrow={copy.bestsellers?.eyebrow || 'Bestsellers'}
            title={copy.bestsellers?.title || 'Everyone’s favourite'}
            subtitle={copy.bestsellers?.subtitle}
            action={
              <Link to={copy.bestsellers?.href || '/collections/bestsellers'} className="text-sm uppercase tracking-[0.16em] text-secondary">
                {copy.bestsellers?.cta || 'View all →'}
              </Link>
            }
          />
          <div
            className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6 [&_.text-muted]:text-white/50 [&_a]:text-[#f6f1ea] [&_article]:text-[#f6f1ea]"
            data-lux="stagger"
          >
            {data.bestsellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {styleTiles.length > 0 && (
        <section className="container-pad py-16 md:py-24" data-lux="section">
          <SectionHeading
            align="center"
            eyebrow={copy.edit?.eyebrow || 'The edit'}
            title={copy.edit?.title || 'Shop by mood'}
            subtitle={copy.edit?.subtitle}
          />
          <div className="grid gap-4 md:grid-cols-3" data-lux="stagger">
            {styleTiles.map((c, i) => (
              <Link
                key={c._id}
                to={`/collections/${c.slug}`}
                className={`group relative min-h-[440px] overflow-hidden bg-black ${i === 1 ? 'md:translate-y-8' : ''}`}
                data-lux="clip"
              >
                {c.image && (
                  <img
                    src={c.image}
                    alt={c.name}
                    data-lux="parallax"
                    data-speed="16"
                    className="absolute inset-0 h-[125%] w-full object-cover opacity-85 will-change-transform"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-secondary">Collection</p>
                  <p className="mt-2 font-display text-3xl md:text-4xl">{c.name}</p>
                  {c.description && <p className="mt-2 line-clamp-2 text-sm text-white/70">{c.description}</p>}
                  <span className="mt-5 inline-block text-xs uppercase tracking-[0.2em] underline-offset-4 group-hover:underline">
                    Shop now
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {promo && (
        <section className="relative min-h-[56vh] overflow-hidden" data-lux="promo">
          <img
            src={promo.image}
            alt=""
            data-lux="promo-media"
            className="absolute inset-0 h-full w-full scale-110 object-cover will-change-transform"
          />
          <div className="absolute inset-0 bg-black/55" />
          <div className="container-pad relative flex min-h-[56vh] items-center py-16">
            <div className="max-w-xl text-white" data-lux="promo-copy">
              <p className="text-[11px] uppercase tracking-[0.3em] text-secondary">{promo.eyebrow || 'Limited edit'}</p>
              <h2 className="mt-3 font-display text-4xl md:text-6xl">{promo.title}</h2>
              <p className="mt-4 text-white/75">{promo.subtitle}</p>
              <Link to={promo.href || '/collections/gift-sets'} className="mt-8 inline-block">
                <Button variant="secondary" className="px-8 py-3">
                  {promo.ctaLabel || 'Discover'}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {notes.length > 0 && (
      <section className="container-pad py-16 md:py-24" data-lux="section">
        <SectionHeading
          align="center"
          eyebrow={copy.notes?.eyebrow || 'Notes'}
          title={copy.notes?.title || 'Shop by scent family'}
          subtitle={copy.notes?.subtitle}
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5" data-lux="stagger">
          {notes.map((c) => (
            <Link
              key={c._id}
              to={`/collections/${c.slug}`}
              className="group relative aspect-[5/4] overflow-hidden bg-[#efe8dc]"
              data-lux="clip"
            >
              {c.image && (
                <img
                  src={c.image}
                  alt={c.name}
                  data-lux="parallax"
                  data-speed="10"
                  className="absolute inset-0 h-[120%] w-full object-cover will-change-transform"
                />
              )}
              <div className="absolute inset-0 bg-black/35 transition group-hover:bg-black/45" />
              <div className="absolute inset-0 flex items-end p-5">
                <div>
                  <p className="font-display text-2xl text-white md:text-3xl">{c.name}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/70 opacity-0 transition group-hover:opacity-100">
                    Explore →
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      )}

      <section className="border-y border-border bg-surface" data-lux="section">
        <div className="container-pad grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-secondary">{copy.guidance?.eyebrow || 'Guidance'}</p>
            <div className="mb-4 mt-3 h-px w-12 origin-left bg-secondary/70" data-lux="rule" />
            <h2 className="font-display text-4xl md:text-5xl" data-lux="heading">
              {copy.guidance?.title || 'Not sure where to start?'}
            </h2>
            <p className="mt-4 max-w-md text-muted">{copy.guidance?.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {(copy.guidance?.links || [
                { label: 'For her', href: '/collections/for-her' },
                { label: 'For him', href: '/collections/for-him' },
                { label: 'Try decants', href: '/collections/decants-minis' },
              ]).map((link, i) => (
                <Link key={link.href} to={link.href}>
                  <Button variant={i === 0 ? 'primary' : i === 1 ? 'outline' : 'ghost'}>{link.label}</Button>
                </Link>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3" data-lux="stagger">
            {(data.featuredCollections || []).slice(0, 4).map((c) => (
              <Link key={c._id} to={`/collections/${c.slug}`} className="group overflow-hidden bg-[#efe8dc]">
                <div className="aspect-square overflow-hidden" data-lux="clip">
                  {c.image && (
                    <img
                      src={c.image}
                      alt={c.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  )}
                </div>
                <p className="px-3 py-3 text-center text-xs uppercase tracking-[0.14em]">{c.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-pad py-16 md:py-24" data-lux="section">
        <SectionHeading
          eyebrow={copy.arrivals?.eyebrow || 'Just in'}
          title={copy.arrivals?.title || 'New arrivals'}
          subtitle={copy.arrivals?.subtitle}
          action={
            <Link to={copy.arrivals?.href || '/collections/new-arrivals'} className="text-sm uppercase tracking-[0.16em] text-secondary">
              {copy.arrivals?.cta || 'View all →'}
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6" data-lux="stagger">
          {data.newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="bg-[#efe8dc]/55 py-16 md:py-24" data-lux="section">
        <div className="container-pad space-y-16">
          {(data.forHer || []).length > 0 && (
            <div>
              <SectionHeading
                eyebrow={copy.forHer?.eyebrow || 'For her'}
                title={copy.forHer?.title || 'Perfumes for her'}
                action={
                  <Link to={copy.forHer?.href || '/collections/for-her'} className="text-sm uppercase tracking-[0.16em] text-secondary">
                    {copy.forHer?.cta || 'Shop for her →'}
                  </Link>
                }
              />
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6" data-lux="stagger">
                {data.forHer.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
          {(data.forHim || []).length > 0 && (
            <div>
              <SectionHeading
                eyebrow={copy.forHim?.eyebrow || 'For him'}
                title={copy.forHim?.title || 'Perfumes for him'}
                action={
                  <Link to={copy.forHim?.href || '/collections/for-him'} className="text-sm uppercase tracking-[0.16em] text-secondary">
                    {copy.forHim?.cta || 'Shop for him →'}
                  </Link>
                }
              />
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6" data-lux="stagger">
                {data.forHim.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="container-pad py-16 md:py-24" data-lux="section">
        <SectionHeading
          align="center"
          eyebrow={copy.brands?.eyebrow || 'Houses'}
          title={copy.brands?.title || 'Shop by brand'}
          subtitle={copy.brands?.subtitle}
          action={
            <Link to={copy.brands?.href || '/brands'} className="text-sm uppercase tracking-[0.16em] text-secondary">
              {copy.brands?.cta || 'All brands →'}
            </Link>
          }
        />
        <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-5" data-lux="stagger">
          {data.brands.map((b) => (
            <Link
              key={b._id}
              to={`/brands/${b.slug}`}
              className="group overflow-hidden border border-border bg-surface transition hover:border-secondary"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#efe8dc]" data-lux="clip">
                {b.logo ? (
                  <img
                    src={b.logo}
                    alt={b.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : null}
              </div>
              <div className="px-3 py-4 text-center">
                <p className="font-display text-xl">{b.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-[#171412] py-16 text-[#f6f1ea] md:py-24" data-lux="section">
        <div className="container-pad">
          <SectionHeading
            align="center"
            eyebrow={copy.quotes?.eyebrow || 'Worn & loved'}
            title={copy.quotes?.title || 'Notes from customers'}
            subtitle={copy.quotes?.subtitle}
          />
          <div className="grid gap-5 md:grid-cols-3" data-lux="quotes" style={{ perspective: '900px' }}>
            {(data.testimonials || []).map((t, i) => (
              <blockquote
                key={i}
                className="border border-white/10 bg-white/[0.03] p-7 transition hover:border-secondary/50"
              >
                <p className="text-secondary">{'★'.repeat(t.rating || 5)}</p>
                <p className="mt-4 font-display text-2xl leading-snug text-white md:text-3xl">“{t.quote}”</p>
                <footer className="mt-6 text-xs uppercase tracking-[0.18em] text-white/45">— {t.name}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
