import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../lib/api';
import { useSiteContent } from '../lib/siteContent';
import { openCart, toggleMobileNav, closeMobileNav } from '../store/uiSlice';

function IconSearch() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="11" cy="11" r="6.25" />
      <path d="M16.2 16.2 20.5 20.5" strokeLinecap="round" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 19.2c1.4-2.6 3.7-3.9 6.5-3.9s5.1 1.3 6.5 3.9" strokeLinecap="round" />
    </svg>
  );
}

function IconHeart() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M12 19.2s-6.2-3.9-6.2-8.1A3.5 3.5 0 0 1 12 8.2a3.5 3.5 0 0 1 6.2 2.9c0 4.2-6.2 8.1-6.2 8.1Z" strokeLinejoin="round" />
    </svg>
  );
}

function IconBag() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M6.5 8.5h11l-.7 11H7.2l-.7-11Z" strokeLinejoin="round" />
      <path d="M9 8.5V7.2A3 3 0 0 1 12 4.2a3 3 0 0 1 3 3v1.3" strokeLinecap="round" />
    </svg>
  );
}

function IconChevron() {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M2.5 4.5 6 8l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Header({ announcement }) {
  const site = useSiteContent();
  const shopName = site?.storeName || 'AROMA LANE';
  const arabic = site?.arabicLine || 'عطور فاخرة';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const cart = useSelector((s) => s.cart);
  const { mobileNavOpen } = useSelector((s) => s.ui);
  const [menus, setMenus] = useState([]);
  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [openMenu, setOpenMenu] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [barHeight, setBarHeight] = useState(0);
  const headerRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    api.get('/menus').then((r) => setMenus(r.data.header || []));
  }, []);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled((prev) => (prev ? y > 40 : y > 140));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useLayoutEffect(() => {
    if (scrolled) return;
    const height = headerRef.current?.offsetHeight || 0;
    setBarHeight((prev) => (prev === height ? prev : height));
  }, [scrolled, announcement, menus.length]);

  useEffect(() => {
    if (q.trim().length < 2) return setSuggestions([]);
    const t = setTimeout(() => {
      api.get('/search/suggest', { params: { q } }).then((r) => setSuggestions(r.data.suggestions || []));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const count = (cart.items || []).reduce((s, i) => s + i.qty, 0);

  function isCurrent(item) {
    if (pathname === item.href) return true;
    return item.children?.some((child) => pathname === child.href);
  }

  function submitSearch() {
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
    setSuggestions([]);
    setSearchOpen(false);
  }

  return (
    <>
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-40">
      {announcement && !scrolled && (
        <div className="overflow-hidden border-b border-[#c6a15b]/40 bg-[#0e0c0a] text-[#e8d7b0]">
          <div className="marquee-track flex w-max gap-12 whitespace-nowrap px-4 py-2 text-xs tracking-[0.14em]">
            <span>{announcement}</span>
            <span>{announcement}</span>
          </div>
        </div>
      )}
      <div
        className={`border-b transition-colors duration-300 ${
          scrolled ? 'border-[#e6d8c2] bg-[#fbf7f1]' : 'border-[#e6d8c2]/80 bg-[#fbf7f1]/95 backdrop-blur-md'
        }`}
      >
        {scrolled && (
          <div className="container-pad hidden h-[54px] grid-cols-[7.5rem_minmax(0,1fr)_7.5rem] items-center md:grid">
            <div className="relative">
              <button
                type="button"
                aria-label="Search"
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen((open) => !open)}
                className="text-[#2c261f] transition hover:text-secondary"
              >
                <IconSearch />
              </button>
              {searchOpen && (
                <div className="absolute left-0 top-[calc(100%+10px)] z-50 w-72 border border-[#ece8e1] bg-white p-3 shadow-[0_12px_32px_rgba(28,26,23,0.08)]">
                  <input
                    autoFocus
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitSearch();
                    }}
                    placeholder="Search fragrances"
                    className="w-full border-b border-border bg-transparent py-2 text-sm outline-none"
                  />
                  {suggestions.length > 0 && (
                    <div className="mt-2">
                      {suggestions.map((s) => (
                        <Link
                          key={s.slug}
                          to={`/products/${s.slug}`}
                          className="flex items-center gap-3 px-1 py-2 text-sm hover:text-secondary"
                          onClick={() => {
                            setSuggestions([]);
                            setSearchOpen(false);
                          }}
                        >
                          {s.image && <img src={s.image} alt="" className="h-10 w-8 object-cover" />}
                          {s.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <nav className="flex items-center justify-center gap-6 text-[13px] lowercase text-[#3a322b]">
              {menus.map((item) => {
                const current = isCurrent(item);
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(item.label)}
                    onMouseLeave={() => setOpenMenu(null)}
                  >
                    <Link
                      to={item.href}
                      className={`inline-flex items-center gap-1 py-2 transition hover:text-black ${
                        current ? 'text-black' : ''
                      }`}
                    >
                      <span className={`relative ${current ? 'after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:bg-[#8d7344]' : ''}`}>
                        {item.label}
                      </span>
                      {item.children?.length > 0 && <IconChevron />}
                    </Link>
                    {item.children?.length > 0 && openMenu === item.label && (
                      <div className="absolute left-1/2 top-full z-50 min-w-48 -translate-x-1/2 border border-[#ece8e1] bg-white px-4 py-3 shadow-[0_12px_32px_rgba(28,26,23,0.08)]">
                        <div className="grid gap-2 text-[13px] normal-case">
                          {item.children.map((child) => (
                            <Link key={child.href} to={child.href} className="hover:text-secondary">
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <div className="flex items-center justify-end gap-3.5 text-[#2c261f]">
              <Link to={user ? '/account' : '/account/login'} aria-label={user ? 'Account' : 'Login'} className="transition hover:text-secondary">
                <IconUser />
              </Link>
              <Link to="/account/wishlist" aria-label="Wishlist" className="transition hover:text-secondary">
                <IconHeart />
              </Link>
              <button type="button" aria-label="Bag" onClick={() => dispatch(openCart())} className="relative transition hover:text-secondary">
                <IconBag />
                {count > 0 && (
                  <span className="absolute -right-2 -top-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary px-1 text-[9px] text-white">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>
        )}

        <div
          className={`container-pad grid grid-cols-[1fr_auto_1fr] items-center gap-4 transition-all duration-300 ${
            scrolled ? 'py-1.5 md:hidden' : 'py-4'
          }`}
        >
          <div className="flex items-center gap-3">
            <button className="md:hidden" aria-label="Menu" onClick={() => dispatch(toggleMobileNav())}>
              ☰
            </button>
            <div className={`relative hidden w-full max-w-xs md:block ${scrolled ? 'opacity-90' : ''}`}>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitSearch();
                }}
                placeholder="Search fragrances"
                className={`w-full border-b border-border bg-transparent text-sm outline-none transition-all ${
                  scrolled ? 'py-1' : 'py-2'
                }`}
              />
              {suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 border border-border bg-surface shadow-lg">
                  {suggestions.map((s) => (
                    <Link
                      key={s.slug}
                      to={`/products/${s.slug}`}
                      className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-background"
                      onClick={() => setSuggestions([])}
                    >
                      {s.image && <img src={s.image} alt="" className="h-10 w-8 object-cover" />}
                      {s.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Link to="/" className="justify-self-center text-center" onClick={() => dispatch(closeMobileNav())}>
            <img
              src="/logo.png"
              alt={shopName}
              className={`mx-auto object-contain transition-all duration-300 ${
                scrolled ? 'h-8 w-8 md:h-9 md:w-9' : 'h-14 w-14 md:h-[68px] md:w-[68px]'
              }`}
            />
            <div
              className={`font-display tracking-[0.32em] transition-all duration-300 ${
                scrolled ? 'mt-0 text-sm md:text-base' : 'mt-1 text-lg md:text-[22px]'
              }`}
            >
              {shopName}
            </div>
            {!scrolled && arabic && (
              <p className="mt-0.5 text-center">
                <span className="font-arabic inline-block text-[15px] leading-none text-[#c6a15b]" dir="rtl" lang="ar">
                  {arabic}
                </span>
              </p>
            )}
          </Link>

          <div
            className={`flex items-center justify-end gap-5 text-xs uppercase tracking-[0.14em] transition-all ${
              scrolled ? 'gap-4' : 'gap-5'
            }`}
          >
            <Link to={user ? '/account' : '/account/login'} className="hidden sm:inline hover:text-secondary">
              {user ? 'Account' : 'Login'}
            </Link>
            <Link to="/account/wishlist" className="hover:text-secondary">
              Wishlist
            </Link>
            <button onClick={() => dispatch(openCart())} className="relative hover:text-secondary">
              Bag
              {count > 0 && (
                <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1 text-[10px] tracking-normal text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav
          className={`container-pad items-center justify-center gap-9 border-t border-border/50 pb-3.5 pt-3 text-[11px] uppercase tracking-[0.2em] ${
            scrolled ? 'hidden' : 'hidden md:flex'
          }`}
        >
          {menus.map((item) => (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={() => setOpenMenu(item.label)}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link to={item.href} className="py-2 transition hover:text-secondary">
                {item.label}
              </Link>
              {item.children?.length > 0 && openMenu === item.label && (
                <div className="absolute left-1/2 top-full z-50 min-w-52 -translate-x-1/2 border border-border bg-surface p-4 shadow-xl">
                  <div className="grid gap-2 text-[11px] normal-case tracking-normal">
                    {item.children.map((c) => (
                      <Link key={c.href} to={c.href} className="hover:text-secondary">
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => dispatch(closeMobileNav())}>
          <div className="drawer-enter h-full w-[84%] max-w-sm bg-surface p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-2xl tracking-[0.2em]">{shopName}</span>
              <button onClick={() => dispatch(closeMobileNav())}>Close</button>
            </div>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="mb-4 w-full border border-border px-3 py-2"
            />
            <div className="space-y-4">
              {menus.map((item) => (
                <div key={item.label}>
                  <Link to={item.href} onClick={() => dispatch(closeMobileNav())} className="font-medium">
                    {item.label}
                  </Link>
                  <div className="mt-2 space-y-1 pl-3 text-sm text-muted">
                    {item.children?.map((c) => (
                      <Link key={c.href} to={c.href} className="block" onClick={() => dispatch(closeMobileNav())}>
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
    <div aria-hidden="true" style={{ height: barHeight }} />
    </>
  );
}
