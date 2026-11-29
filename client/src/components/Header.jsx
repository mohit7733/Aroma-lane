import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../lib/api';
import { openCart, toggleMobileNav, closeMobileNav } from '../store/uiSlice';

export default function Header({ announcement }) {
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

  useEffect(() => {
    api.get('/menus').then((r) => setMenus(r.data.header || []));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) return setSuggestions([]);
    const t = setTimeout(() => {
      api.get('/search/suggest', { params: { q } }).then((r) => setSuggestions(r.data.suggestions || []));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const count = (cart.items || []).reduce((s, i) => s + i.qty, 0);

  return (
    <header className={`sticky top-0 z-40 transition-shadow duration-300 ${scrolled ? 'shadow-[0_8px_28px_rgba(28,26,23,0.08)]' : ''}`}>
      {announcement && (
        <div
          className={`overflow-hidden bg-primary text-white transition-all duration-300 ${
            scrolled ? 'max-h-0 py-0 opacity-0' : 'max-h-10 opacity-100'
          }`}
        >
          <div className="marquee-track flex w-max gap-12 whitespace-nowrap px-4 py-2 text-xs tracking-[0.14em]">
            <span>{announcement}</span>
            <span>{announcement}</span>
          </div>
        </div>
      )}
      <div className="border-b border-border/80 bg-[#f6f3ee]/95 backdrop-blur-md transition-all duration-300">
        <div
          className={`container-pad grid grid-cols-[1fr_auto_1fr] items-center gap-4 transition-all duration-300 ${
            scrolled ? 'py-1.5' : 'py-4'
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
                  if (e.key === 'Enter' && q.trim()) {
                    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
                    setSuggestions([]);
                  }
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
              alt="AROMA LANE"
              className={`mx-auto object-contain transition-all duration-300 ${
                scrolled ? 'h-8 w-8 md:h-9 md:w-9' : 'h-14 w-14 md:h-[68px] md:w-[68px]'
              }`}
            />
            <div
              className={`font-display tracking-[0.32em] transition-all duration-300 ${
                scrolled ? 'mt-0 text-sm md:text-base' : 'mt-1 text-lg md:text-[22px]'
              }`}
            >
              AROMA LANE
            </div>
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
          className={`container-pad hidden items-center justify-center gap-9 border-t border-border/50 text-[11px] uppercase tracking-[0.2em] transition-all duration-300 md:flex ${
            scrolled ? 'max-h-0 overflow-hidden border-transparent pb-0 pt-0 opacity-0' : 'max-h-14 pb-3.5 pt-3 opacity-100'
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
              {item.children?.length > 0 && openMenu === item.label && !scrolled && (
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
              <span className="font-display text-2xl tracking-[0.2em]">AROMA LANE</span>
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
  );
}
