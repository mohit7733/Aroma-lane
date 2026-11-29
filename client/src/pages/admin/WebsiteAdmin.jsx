import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Button, Input, Spinner, Textarea } from '../../components/ui';

const homeBlocks = [
  ['heroSecondary', 'Big photo — second button', ['label', 'href']],
  ['gifts', 'Gift row', ['eyebrow', 'title', 'subtitle', 'cta', 'href']],
  ['bestsellers', 'Bestsellers', ['eyebrow', 'title', 'subtitle', 'cta', 'href']],
  ['edit', 'Shop by mood', ['eyebrow', 'title', 'subtitle']],
  ['notes', 'Scent families', ['eyebrow', 'title', 'subtitle']],
  ['guidance', 'Not sure where to start', ['eyebrow', 'title', 'subtitle']],
  ['arrivals', 'New arrivals', ['eyebrow', 'title', 'subtitle', 'cta', 'href']],
  ['forHer', 'For her', ['eyebrow', 'title', 'cta', 'href']],
  ['forHim', 'For him', ['eyebrow', 'title', 'cta', 'href']],
  ['brands', 'Brands', ['eyebrow', 'title', 'subtitle', 'cta', 'href']],
  ['quotes', 'Customer quotes', ['eyebrow', 'title', 'subtitle']],
];

const fieldLabel = {
  eyebrow: 'Small label',
  title: 'Heading',
  subtitle: 'Sentence',
  cta: 'Button text',
  href: 'Button link',
  label: 'Button text',
};

function Field({ label, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-muted">{label}</span>
      {children}
    </label>
  );
}

export default function WebsiteAdmin() {
  const [tab, setTab] = useState('name');
  const [content, setContent] = useState(null);
  const [menus, setMenus] = useState(null);
  const [menuKey, setMenuKey] = useState('header');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/settings').then((r) => setContent(r.data.content)).catch(() => setError('Could not load shop words.'));
    api.get('/admin/menus').then((r) => setMenus(r.data)).catch(() => setMenus({ header: [], footer: [] }));
  }, []);

  if (error) return <p className="text-accent">{error}</p>;
  if (!content) return <Spinner />;

  function setHome(key, field, value) {
    setContent({
      ...content,
      home: { ...content.home, [key]: { ...content.home[key], [field]: value } },
    });
  }

  function setPage(field, value) {
    setContent({ ...content, productPage: { ...content.productPage, [field]: value } });
  }

  async function saveWords(e) {
    e.preventDefault();
    setMsg('');
    const { data } = await api.patch('/admin/settings', {
      storeName: content.storeName,
      arabicLine: content.arabicLine,
      footerBlurb: content.footerBlurb,
      announcement: content.announcement,
      supportEmail: content.supportEmail,
      supportPhone: content.supportPhone,
      trustItems: content.trustItems,
      home: content.home,
      productPage: content.productPage,
    });
    setContent(data.content);
    setMsg('Saved. Refresh the shop to see it.');
  }

  async function saveMenu() {
    setMsg('');
    await api.put(`/admin/menus/${menuKey}`, { items: menus[menuKey] });
    setMsg('Menu saved. Refresh the shop to see it.');
  }

  function updateItem(index, patch) {
    const items = menus[menuKey].map((item, i) => (i === index ? { ...item, ...patch } : item));
    setMenus({ ...menus, [menuKey]: items });
  }

  function updateChild(itemIndex, childIndex, patch) {
    const item = menus[menuKey][itemIndex];
    const children = (item.children || []).map((child, i) => (i === childIndex ? { ...child, ...patch } : child));
    updateItem(itemIndex, { children });
  }

  const tabs = [
    ['name', 'Name & footer'],
    ['home', 'Homepage'],
    ['product', 'Product page'],
    ['menus', 'Menus'],
  ];

  return (
    <div>
      <h1 className="font-display text-3xl">Words & menus</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Change the sentences visitors read. Products, prices, and photos stay in Catalog and Banners. Save, then refresh the shop.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => { setTab(id); setMsg(''); }}
            className={`rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.14em] ${tab === id ? 'bg-[#12100e] text-[#f6f1e7]' : 'border border-border bg-surface'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {msg && <p className="mt-4 text-sm text-secondary">{msg}</p>}

      {tab !== 'menus' && (
        <form onSubmit={saveWords} className="mt-6 max-w-3xl space-y-6">
          {tab === 'name' && (
            <>
              <Field label="Shop name">
                <Input value={content.storeName || ''} onChange={(e) => setContent({ ...content, storeName: e.target.value })} />
              </Field>
              <Field label="Arabic line under the name">
                <Input value={content.arabicLine || ''} onChange={(e) => setContent({ ...content, arabicLine: e.target.value })} />
              </Field>
              <Field label="Top announcement bar">
                <Input value={content.announcement || ''} onChange={(e) => setContent({ ...content, announcement: e.target.value })} />
              </Field>
              <Field label="Footer sentence">
                <Textarea rows={3} value={content.footerBlurb || ''} onChange={(e) => setContent({ ...content, footerBlurb: e.target.value })} />
              </Field>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Footer email">
                  <Input value={content.supportEmail || ''} onChange={(e) => setContent({ ...content, supportEmail: e.target.value })} />
                </Field>
                <Field label="Footer phone">
                  <Input value={content.supportPhone || ''} onChange={(e) => setContent({ ...content, supportPhone: e.target.value })} />
                </Field>
              </div>
              <Field label="Scrolling promises — one per line">
                <Textarea
                  rows={5}
                  value={(content.trustItems || []).join('\n')}
                  onChange={(e) => setContent({ ...content, trustItems: e.target.value.split('\n').map((line) => line.trim()).filter(Boolean) })}
                />
              </Field>
            </>
          )}

          {tab === 'home' && (
            <div className="space-y-5">
              <p className="text-sm text-muted">
                These are the headings. The bottles inside each row come from product flags (bestseller, new, gift set) and from collections marked Featured or Family.
              </p>
              {homeBlocks.map(([key, title, fields]) => (
                <div key={key} className="border border-border bg-surface p-4">
                  <h2 className="font-display text-2xl">{title}</h2>
                  <div className="mt-3 grid gap-3">
                    {fields.map((field) => (
                      <Field key={field} label={fieldLabel[field]}>
                        {field === 'subtitle' ? (
                          <Textarea rows={2} value={content.home?.[key]?.[field] || ''} onChange={(e) => setHome(key, field, e.target.value)} />
                        ) : (
                          <Input value={content.home?.[key]?.[field] || ''} onChange={(e) => setHome(key, field, e.target.value)} />
                        )}
                      </Field>
                    ))}
                  </div>
                  {key === 'guidance' && (
                    <div className="mt-4 space-y-2">
                      <p className="text-[11px] uppercase tracking-[0.12em] text-muted">Buttons</p>
                      {(content.home.guidance.links || []).map((link, i) => (
                        <div key={i} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                          <Input
                            value={link.label}
                            placeholder="Button text"
                            onChange={(e) => {
                              const links = content.home.guidance.links.map((item, idx) => (idx === i ? { ...item, label: e.target.value } : item));
                              setHome('guidance', 'links', links);
                            }}
                          />
                          <Input
                            value={link.href}
                            placeholder="/collections/for-her"
                            onChange={(e) => {
                              const links = content.home.guidance.links.map((item, idx) => (idx === i ? { ...item, href: e.target.value } : item));
                              setHome('guidance', 'links', links);
                            }}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setHome('guidance', 'links', content.home.guidance.links.filter((_, idx) => idx !== i))}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setHome('guidance', 'links', [...(content.home.guidance.links || []), { label: '', href: '/' }])}
                      >
                        + Add button
                      </Button>
                    </div>
                  )}
                </div>
              ))}
              <p className="text-sm text-muted">
                Customer quotes themselves are edited under Shipping & payments → Notes from customers. This block only changes the heading above them.
              </p>
            </div>
          )}

          {tab === 'product' && (
            <div className="space-y-4">
              <Field label="Checkout line">
                <Input value={content.productPage.checkoutNote || ''} onChange={(e) => setPage('checkoutNote', e.target.value)} />
              </Field>
              <Field label="Authenticity heading">
                <Input value={content.productPage.authenticityTitle || ''} onChange={(e) => setPage('authenticityTitle', e.target.value)} />
              </Field>
              <Field label="Authenticity sentence">
                <Textarea rows={3} value={content.productPage.authenticityBody || ''} onChange={(e) => setPage('authenticityBody', e.target.value)} />
              </Field>
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.12em] text-muted">Three promise boxes</p>
                {(content.productPage.assurances || []).map((item, i) => (
                  <div key={i} className="grid gap-2 border border-border p-3 md:grid-cols-3">
                    {['kicker', 'title', 'detail'].map((field) => (
                      <Input
                        key={field}
                        value={item[field] || ''}
                        placeholder={field}
                        onChange={(e) => {
                          const assurances = content.productPage.assurances.map((row, idx) => (idx === i ? { ...row, [field]: e.target.value } : row));
                          setPage('assurances', assurances);
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
              <Field label="Returns heading">
                <Input value={content.productPage.returnsTitle || ''} onChange={(e) => setPage('returnsTitle', e.target.value)} />
              </Field>
              <Field label="Returns paragraph">
                <Textarea rows={4} value={content.productPage.returnsBody || ''} onChange={(e) => setPage('returnsBody', e.target.value)} />
              </Field>
              <Field label="Full policy link">
                <Input value={content.productPage.returnsHref || ''} onChange={(e) => setPage('returnsHref', e.target.value)} />
              </Field>
              <Field label="Decants heading">
                <Input value={content.productPage.decantsTitle || ''} onChange={(e) => setPage('decantsTitle', e.target.value)} />
              </Field>
              <Field label="Decants paragraph">
                <Textarea rows={3} value={content.productPage.decantsBody || ''} onChange={(e) => setPage('decantsBody', e.target.value)} />
              </Field>
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.12em] text-muted">Decant points</p>
                {(content.productPage.decantPoints || []).map((point, i) => (
                  <div key={i} className="grid gap-2 border border-border p-3">
                    <Input
                      value={point.title || ''}
                      placeholder="Title"
                      onChange={(e) => {
                        const decantPoints = content.productPage.decantPoints.map((row, idx) => (idx === i ? { ...row, title: e.target.value } : row));
                        setPage('decantPoints', decantPoints);
                      }}
                    />
                    <Textarea
                      rows={2}
                      value={point.body || ''}
                      placeholder="Sentence"
                      onChange={(e) => {
                        const decantPoints = content.productPage.decantPoints.map((row, idx) => (idx === i ? { ...row, body: e.target.value } : row));
                        setPage('decantPoints', decantPoints);
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      className="justify-self-start text-xs"
                      onClick={() => setPage('decantPoints', content.productPage.decantPoints.filter((_, idx) => idx !== i))}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPage('decantPoints', [...(content.productPage.decantPoints || []), { title: '', body: '' }])}
                >
                  + Add point
                </Button>
              </div>
            </div>
          )}

          <Button type="submit">Save words</Button>
        </form>
      )}

      {tab === 'menus' && menus && (
        <div className="mt-6 max-w-3xl space-y-4">
          <div className="flex gap-2">
            {['header', 'footer'].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMenuKey(key)}
                className={`rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.14em] ${menuKey === key ? 'bg-[#c6a15b] text-[#12100e]' : 'border border-border'}`}
              >
                {key === 'header' ? 'Top menu' : 'Footer links'}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted">
            Label is what people click. Link is where it goes, for example <span className="font-medium">/collections/for-her</span> or <span className="font-medium">/pages/about</span>.
            {menuKey === 'header' ? ' A top item can have a dropdown of smaller links.' : ' Footer links have no dropdown.'}
          </p>
          {(menus[menuKey] || []).map((item, i) => (
            <div key={i} className="border border-border bg-surface p-4">
              <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                <Input value={item.label || ''} placeholder="Label" onChange={(e) => updateItem(i, { label: e.target.value })} />
                <Input value={item.href || ''} placeholder="/collections/bestsellers" onChange={(e) => updateItem(i, { href: e.target.value })} />
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setMenus({ ...menus, [menuKey]: menus[menuKey].filter((_, idx) => idx !== i) })}
                >
                  Remove
                </Button>
              </div>
              {menuKey === 'header' && (
                <div className="mt-3 space-y-2 border-l border-[#c6a15b] pl-3">
                  {(item.children || []).map((child, c) => (
                    <div key={c} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                      <Input value={child.label || ''} placeholder="Dropdown label" onChange={(e) => updateChild(i, c, { label: e.target.value })} />
                      <Input value={child.href || ''} placeholder="/collections/woody" onChange={(e) => updateChild(i, c, { href: e.target.value })} />
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => updateItem(i, { children: item.children.filter((_, idx) => idx !== c) })}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" className="text-xs" onClick={() => updateItem(i, { children: [...(item.children || []), { label: '', href: '' }] })}>
                    + Dropdown link
                  </Button>
                </div>
              )}
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMenus({ ...menus, [menuKey]: [...(menus[menuKey] || []), { label: '', href: '', children: [] }] })}
            >
              + Add link
            </Button>
            <Button type="button" onClick={saveMenu}>Save menu</Button>
          </div>
        </div>
      )}
    </div>
  );
}
