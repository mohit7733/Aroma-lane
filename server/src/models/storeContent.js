export const defaultTrustItems = [
  'Authentic sealed bottles',
  'Honest decants',
  'Free shipping above ₹999',
  'Complimentary samples above ₹2,000',
  'Partial COD available',
];

export const defaultHome = {
  heroSecondary: { label: 'Explore gifts', href: '/collections/gift-sets' },
  gifts: {
    eyebrow: 'Gifting',
    title: 'Gifts that smell like celebration',
    subtitle: 'Curated discovery sets and ready-to-wrap edits — crafted for evenings, weddings, and first impressions.',
    href: '/collections/gift-sets',
    cta: 'View all gifts →',
  },
  bestsellers: {
    eyebrow: 'Bestsellers',
    title: 'Everyone’s favourite',
    subtitle: 'The compositions reordered most — from first spray to dry-down.',
    href: '/collections/bestsellers',
    cta: 'View all →',
  },
  edit: {
    eyebrow: 'The edit',
    title: 'Shop by mood',
    subtitle: 'Editorial lanes for him, her, and shared signatures.',
  },
  notes: {
    eyebrow: 'Notes',
    title: 'Shop by scent family',
    subtitle: 'Begin with the note that feels like you — then find the bottle.',
  },
  guidance: {
    eyebrow: 'Guidance',
    title: 'Not sure where to start?',
    subtitle:
      'Begin with gender, then lean into a family — woody nights, floral mornings, or aquatic clarity. Or open a discovery set and let the scent choose you.',
    links: [
      { label: 'For her', href: '/collections/for-her' },
      { label: 'For him', href: '/collections/for-him' },
      { label: 'Try decants', href: '/collections/decants-minis' },
    ],
  },
  arrivals: {
    eyebrow: 'Just in',
    title: 'New arrivals',
    subtitle: 'Fresh stock on the lane — limited first pours.',
    href: '/collections/new-arrivals',
    cta: 'View all →',
  },
  forHer: {
    eyebrow: 'For her',
    title: 'Perfumes for her',
    href: '/collections/for-her',
    cta: 'Shop for her →',
  },
  forHim: {
    eyebrow: 'For him',
    title: 'Perfumes for him',
    href: '/collections/for-him',
    cta: 'Shop for him →',
  },
  brands: {
    eyebrow: 'Houses',
    title: 'Shop by brand',
    subtitle: 'Independent and atelier houses stocked for AROMA LANE.',
    href: '/brands',
    cta: 'All brands →',
  },
  quotes: {
    eyebrow: 'Worn & loved',
    title: 'Notes from customers',
    subtitle: 'Real wear. Real dry-downs. Real orders.',
  },
};

export const defaultProductPage = {
  checkoutNote: 'Secure checkout · UPI · Cards · Netbanking',
  authenticityTitle: '100% Authentic — Guaranteed',
  authenticityBody:
    'Retail bottles are sealed. Decants are poured from authentic bottles. Every order is checked before it leaves the atelier.',
  assurances: [
    { kicker: 'Payment', title: 'Partial COD', detail: 'Advance now, balance on delivery' },
    { kicker: 'Delivery', title: 'Fast dispatch', detail: 'Free shipping above ₹999' },
    { kicker: 'Assurance', title: '100% authentic', detail: 'Sealed bottles and honest decants' },
  ],
  returnsTitle: 'Return & refund',
  returnsBody:
    'Unopened sealed bottles can be returned within 7 days of delivery. Decants and samples are made to order and are not returnable once shipped. Refunds go back to the original payment method after we receive the parcel.',
  returnsHref: '/pages/return-refund-policy',
  decantsTitle: 'What are decants?',
  decantsBody:
    'Decants are small pours taken from authentic full bottles. They let you wear a fragrance on skin before you commit to a larger size, and they pack easily for travel.',
  decantPoints: [
    { title: 'Test first', body: 'Wear the scent before you buy a full bottle.' },
    { title: 'Travel friendly', body: 'Easy to carry in a bag or on a flight.' },
    { title: 'Vibe check', body: 'Switch scents to match the evening.' },
    { title: 'Spend less', body: 'Try a luxury perfume without the full-bottle price.' },
  ],
};

const defaultFooterBlurb =
  'Premium perfumes, honest decants, and gift-ready discovery sets — composed for everyday luxury.';

function fillObject(base, over) {
  const out = { ...base };
  if (!over || typeof over !== 'object' || Array.isArray(over)) return out;
  for (const [key, value] of Object.entries(over)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(base[key])) {
      out[key] = Array.isArray(value) && value.length ? value : base[key];
    } else if (typeof value === 'string') {
      out[key] = value;
    } else {
      out[key] = value;
    }
  }
  return out;
}

export function publicStore(doc) {
  const s = doc?.toObject ? doc.toObject() : doc || {};
  const homeIn = s.home || {};
  const home = {};
  for (const key of Object.keys(defaultHome)) {
    home[key] = fillObject(defaultHome[key], homeIn[key]);
  }
  const pageIn = s.productPage || {};
  return {
    storeName: s.storeName || 'AROMA LANE',
    announcement: s.announcement || '',
    supportEmail: s.supportEmail || 'hello@aromalane.com',
    supportPhone: s.supportPhone || '',
    footerBlurb: s.footerBlurb || defaultFooterBlurb,
    arabicLine: s.arabicLine || 'عطور فاخرة',
    freeShippingThreshold: s.freeShippingThreshold ?? 999,
    sampleThreshold: s.sampleThreshold ?? 2000,
    codEnabled: s.codEnabled !== false,
    trustItems: Array.isArray(s.trustItems) && s.trustItems.filter(Boolean).length
      ? s.trustItems.filter(Boolean)
      : defaultTrustItems,
    home,
    productPage: {
      ...fillObject(defaultProductPage, pageIn),
      assurances:
        Array.isArray(pageIn.assurances) && pageIn.assurances.length
          ? pageIn.assurances
          : defaultProductPage.assurances,
      decantPoints:
        Array.isArray(pageIn.decantPoints) && pageIn.decantPoints.length
          ? pageIn.decantPoints
          : defaultProductPage.decantPoints,
    },
    testimonials: s.testimonials || [],
  };
}
