import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Button, Input } from './ui';
import { ArabDivider } from './Arabesque';
import { useSiteContent } from '../lib/siteContent';

export default function Footer() {
  const site = useSiteContent();
  const [links, setLinks] = useState([]);
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/menus').then((r) => setLinks(r.data.footer || []));
  }, []);

  async function subscribe(e) {
    e.preventDefault();
    try {
      await api.post('/newsletter', { email });
      setMsg('Subscribed. Welcome to the lane.');
      setEmail('');
    } catch {
      setMsg('Could not subscribe');
    }
  }

  return (
    <footer className="border-t-2 border-[#c6a15b] bg-[#0e0c0a] text-[#f6f1e7]">
      <div className="container-pad grid gap-10 py-12 md:grid-cols-[1.35fr_1fr_1fr] md:gap-12 md:py-16">
        <div>
          <img src="/logo.png" alt="" className="mb-5 h-14 w-14 invert" />
          <h3 className="font-display text-3xl tracking-[0.22em]">{site?.storeName || 'AROMA LANE'}</h3>
          {(site?.arabicLine || 'عطور فاخرة') && (
            <p className="mt-1">
              <span className="font-arabic inline-block text-xl leading-none text-[#e4c98a]" dir="rtl" lang="ar">
                {site?.arabicLine || 'عطور فاخرة'}
              </span>
            </p>
          )}
          <ArabDivider className="mt-4" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
            {site?.footerBlurb ||
              'Premium perfumes, honest decants, and gift-ready discovery sets — composed for everyday luxury.'}
          </p>
          <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-secondary">Newsletter</p>
          <form onSubmit={subscribe} className="mt-3 flex max-w-md flex-col gap-2 sm:flex-row">
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email for releases"
              className="border-white/20 bg-transparent text-white placeholder:text-white/40"
            />
            <Button type="submit" variant="secondary">
              Join
            </Button>
          </form>
          {msg && <p className="mt-2 text-xs text-secondary">{msg}</p>}
        </div>
        <div>
          <h4 className="mb-5 text-[11px] uppercase tracking-[0.22em] text-secondary">Explore</h4>
          <div className="grid gap-2.5 text-sm text-white/70">
            {links.map((l) => (
              <Link key={l.href} to={l.href} className="transition hover:text-white">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h4 className="mb-5 text-[11px] uppercase tracking-[0.22em] text-secondary">Atelier desk</h4>
          <p className="text-sm text-white/70">{site?.supportEmail || 'hello@aromalane.com'}</p>
          {site?.supportPhone && <p className="mt-2 text-sm text-white/70">{site.supportPhone}</p>}
          {!site && <p className="mt-2 text-sm text-white/70">+91 98765 43210</p>}
          <div className="mt-6 space-y-2 text-sm">
            <Link to="/track" className="block text-secondary transition hover:text-white">
              Track your order →
            </Link>
            <Link to="/contact" className="block text-white/70 transition hover:text-white">
              Contact concierge →
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-[11px] uppercase tracking-[0.16em] text-white/35">
        © {new Date().getFullYear()} {site?.storeName || 'AROMA LANE'} · All rights reserved
      </div>
    </footer>
  );
}
