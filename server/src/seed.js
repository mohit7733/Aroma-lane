import bcrypt from 'bcryptjs';
import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';
import { Banner } from './models/Banner.js';
import { Brand } from './models/Brand.js';
import { Collection } from './models/Collection.js';
import { Coupon } from './models/Coupon.js';
import { Faq } from './models/Faq.js';
import { Menu } from './models/Menu.js';
import { Page } from './models/Page.js';
import { Product } from './models/Product.js';
import { Settings } from './models/Settings.js';
import { User } from './models/User.js';
import { ROLES } from './utils/permissions.js';

const img = (seed, w = 800, h = 1000) =>
  `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

const perfumeImages = [
  img('1541643600914-78b084683601'),
  img('1594035910387-fea47794261f'),
  img('1587017539504-67cfbddac569'),
  img('1592945403244-b3fbafd7f539'),
  img('1615634260167-c8cdede054de'),
  img('1595425970377-c9703cf48b6d'),
  img('1523293189794-bd140100e8f1'),
  img('1571875257727-256c39da42af'),
];

function variants(prefix, prices) {
  return prices.map((p) => ({
    sku: `${prefix}-${p.size.replace(/\s+/g, '').toUpperCase()}`,
    barcode: `${prefix}${p.size.replace(/\D/g, '')}`,
    sizeLabel: p.size,
    mrp: p.mrp,
    price: p.price,
    stock: p.stock ?? 25,
    weightGrams: Number(String(p.size).replace(/\D/g, '')) || 50,
  }));
}

export async function seedIfEmpty() {
  const count = await Product.countDocuments();
  if (count > 0) {
    console.log('[seed] Catalog already present');
    return;
  }
  await seedAll();
}

export async function seedAll() {
  console.log('[seed] Seeding AROMA LANE catalog…');
  await Promise.all([
    User.deleteMany({}),
    Brand.deleteMany({}),
    Collection.deleteMany({}),
    Product.deleteMany({}),
    Banner.deleteMany({}),
    Coupon.deleteMany({}),
    Page.deleteMany({}),
    Faq.deleteMany({}),
    Menu.deleteMany({}),
    Settings.deleteMany({}),
  ]);

  const adminHash = await bcrypt.hash(env.seedAdminPassword, 10);
  await User.create({
    name: 'Super Admin',
    email: env.seedAdminEmail,
    phone: '9999999999',
    passwordHash: adminHash,
    role: ROLES.SUPER_ADMIN,
  });

  const pmHash = await bcrypt.hash('Product@Manager1', 10);
  await User.create({
    name: 'Product Manager',
    email: 'products@aromalane.com',
    passwordHash: pmHash,
    role: ROLES.PRODUCT_MANAGER,
  });

  console.log(`[seed] Admin: ${env.seedAdminEmail} / ${env.seedAdminPassword}`);
  console.log('[seed] Product manager: products@aromalane.com / Product@Manager1');

  const brands = await Brand.insertMany([
    {
      name: 'Maison Noor',
      slug: 'maison-noor',
      description: 'Warm Middle Eastern inspired compositions.',
      logo: perfumeImages[3],
      banner: perfumeImages[0],
      seoTitle: 'Maison Noor | AROMA LANE',
      seoDescription: 'Warm Middle Eastern inspired compositions.',
      sort: 1,
    },
    {
      name: 'Atelier Verse',
      slug: 'atelier-verse',
      description: 'Designer-style modern florals and woods.',
      logo: perfumeImages[1],
      banner: perfumeImages[4],
      seoTitle: 'Atelier Verse | AROMA LANE',
      seoDescription: 'Designer-style modern florals and woods.',
      sort: 2,
    },
    {
      name: 'Oud & Ember',
      slug: 'oud-ember',
      description: 'Niche oud and amber signatures.',
      logo: perfumeImages[5],
      banner: perfumeImages[2],
      seoTitle: 'Oud & Ember | AROMA LANE',
      seoDescription: 'Niche oud and amber signatures.',
      sort: 3,
    },
    {
      name: 'Coastal Forme',
      slug: 'coastal-forme',
      description: 'Fresh aquatics and citrus.',
      logo: perfumeImages[6],
      banner: perfumeImages[7],
      seoTitle: 'Coastal Forme | AROMA LANE',
      seoDescription: 'Fresh aquatics and citrus.',
      sort: 4,
    },
    {
      name: 'Velvet Hour',
      slug: 'velvet-hour',
      description: 'Evening gourmands and musks.',
      logo: perfumeImages[7],
      banner: perfumeImages[1],
      seoTitle: 'Velvet Hour | AROMA LANE',
      seoDescription: 'Evening gourmands and musks.',
      sort: 5,
    },
  ]);

  const brand = Object.fromEntries(brands.map((b) => [b.slug, b]));

  const collections = await Collection.insertMany([
    { name: 'For Him', slug: 'for-him', kind: 'gender', featured: true, sort: 1, image: perfumeImages[0], description: 'Masculine woods, aquatics, and evening signatures.' },
    { name: 'For Her', slug: 'for-her', kind: 'gender', featured: true, sort: 2, image: perfumeImages[1], description: 'Florals, musks, and luminous feminine compositions.' },
    { name: 'Unisex', slug: 'unisex', kind: 'gender', featured: true, sort: 3, image: perfumeImages[2], description: 'Shared scents that sit outside gender lines.' },
    { name: 'Middle Eastern', slug: 'middle-eastern', kind: 'category', featured: true, sort: 4, image: perfumeImages[3], description: 'Oud, saffron, amber, and resinous warmth.' },
    { name: 'Designer Edit', slug: 'designer-edit', kind: 'category', featured: true, sort: 5, image: perfumeImages[4], description: 'Modern designer-style florals and woods.' },
    { name: 'Niche Cabinet', slug: 'niche-cabinet', kind: 'category', featured: true, sort: 6, image: perfumeImages[5], description: 'Artisanal houses and rare extrait strengths.' },
    { name: 'Decants & Minis', slug: 'decants-minis', kind: 'category', featured: true, sort: 7, image: perfumeImages[6], description: 'Try before you commit — 5ml and 10ml pours.' },
    { name: 'Gift Sets', slug: 'gift-sets', kind: 'gift', featured: true, sort: 8, image: perfumeImages[7], description: 'Curated discovery sets ready to wrap.' },
    { name: 'New Arrivals', slug: 'new-arrivals', kind: 'campaign', featured: true, sort: 9, image: perfumeImages[2], description: 'Fresh stock just landed on the lane.' },
    { name: 'Bestsellers', slug: 'bestsellers', kind: 'campaign', featured: true, sort: 10, image: perfumeImages[5], description: 'What AROMA LANE customers reorder most.' },
    { name: 'Woody', slug: 'woody', kind: 'family', featured: false, image: perfumeImages[0], description: 'Cedar, sandalwood, and dry forest notes.' },
    { name: 'Floral', slug: 'floral', kind: 'family', featured: false, image: perfumeImages[1], description: 'Rose, magnolia, and soft petal hearts.' },
    { name: 'Aquatic', slug: 'aquatic', kind: 'family', featured: false, image: perfumeImages[6], description: 'Marine breeze, citrus, and clean freshness.' },
    { name: 'Gourmand', slug: 'gourmand', kind: 'family', featured: false, image: perfumeImages[7], description: 'Cacao, vanilla, and edible warmth.' },
  ]);

  const col = Object.fromEntries(collections.map((c) => [c.slug, c]));

  const productDefs = [
    {
      name: 'Noir Circuit Extrait',
      brand: brand['oud-ember'],
      gender: 'men',
      family: 'Woody',
      concentration: 'Extrait',
      notes: { top: ['Bergamot', 'Black pepper'], heart: ['Cedar', 'Rose'], base: ['Oud', 'Amber', 'Musk'] },
      longevity: '10-12 hours',
      sillage: 'Strong',
      featured: true,
      bestseller: true,
      collections: [col['for-him'], col['middle-eastern'], col['niche-cabinet'], col.bestsellers, col.woody, col['decants-minis']],
      prices: [
        { size: '5ml Decant', mrp: 499, price: 379, stock: 40 },
        { size: '10ml Decant', mrp: 899, price: 699, stock: 30 },
        { size: '30ml', mrp: 2499, price: 1999, stock: 18 },
        { size: '100ml', mrp: 6999, price: 5499, stock: 12 },
      ],
    },
    {
      name: 'Saffron Lane',
      brand: brand['maison-noor'],
      gender: 'unisex',
      family: 'Oriental',
      concentration: 'EDP',
      notes: { top: ['Saffron', 'Apple'], heart: ['Rose', 'Jasmine'], base: ['Oud', 'Vanilla'] },
      longevity: '8-10 hours',
      sillage: 'Moderate to strong',
      featured: true,
      newArrival: true,
      collections: [col.unisex, col['middle-eastern'], col['new-arrivals'], col['decants-minis']],
      prices: [
        { size: '5ml Decant', mrp: 450, price: 349, stock: 50 },
        { size: '10ml Decant', mrp: 799, price: 599, stock: 35 },
        { size: '50ml', mrp: 3999, price: 3199, stock: 20 },
        { size: '100ml', mrp: 5999, price: 4699, stock: 15 },
      ],
    },
    {
      name: 'White Petal Sonata',
      brand: brand['atelier-verse'],
      gender: 'women',
      family: 'Floral',
      concentration: 'EDP',
      notes: { top: ['Pear', 'Bergamot'], heart: ['Peony', 'Rose'], base: ['Musk', 'Sandalwood'] },
      longevity: '6-8 hours',
      sillage: 'Moderate',
      featured: true,
      bestseller: true,
      collections: [col['for-her'], col['designer-edit'], col.bestsellers, col.floral, col['decants-minis']],
      prices: [
        { size: '5ml Decant', mrp: 399, price: 299, stock: 40 },
        { size: '10ml Decant', mrp: 699, price: 549, stock: 28 },
        { size: '50ml', mrp: 4499, price: 3599, stock: 14 },
        { size: '100ml', mrp: 6999, price: 5599, stock: 10 },
      ],
    },
    {
      name: 'Tideglass',
      brand: brand['coastal-forme'],
      gender: 'men',
      family: 'Aquatic',
      concentration: 'EDT',
      notes: { top: ['Lemon', 'Sea salt'], heart: ['Geranium', 'Lavender'], base: ['Driftwood', 'Ambergris'] },
      longevity: '5-7 hours',
      sillage: 'Moderate',
      newArrival: true,
      collections: [col['for-him'], col['designer-edit'], col['new-arrivals'], col.aquatic, col['decants-minis']],
      prices: [
        { size: '5ml Decant', mrp: 299, price: 229, stock: 60 },
        { size: '10ml Decant', mrp: 499, price: 399, stock: 40 },
        { size: '100ml', mrp: 3999, price: 2999, stock: 22 },
      ],
    },
    {
      name: 'Cacao Ember',
      brand: brand['velvet-hour'],
      gender: 'unisex',
      family: 'Gourmand',
      concentration: 'EDP',
      notes: { top: ['Cinnamon', 'Orange'], heart: ['Cacao', 'Praline'], base: ['Vanilla', 'Tonka', 'Patchouli'] },
      longevity: '9-11 hours',
      sillage: 'Strong',
      bestseller: true,
      collections: [col.unisex, col['niche-cabinet'], col.bestsellers, col.gourmand, col['decants-minis']],
      prices: [
        { size: '5ml Decant', mrp: 429, price: 349, stock: 33 },
        { size: '10ml Decant', mrp: 749, price: 599, stock: 24 },
        { size: '30ml', mrp: 2299, price: 1899, stock: 16 },
        { size: '100ml', mrp: 5499, price: 4299, stock: 9 },
      ],
    },
    {
      name: 'Desert Ink',
      brand: brand['maison-noor'],
      gender: 'men',
      family: 'Woody',
      concentration: 'EDP',
      notes: { top: ['Cardamom', 'Grapefruit'], heart: ['Incense', 'Violet'], base: ['Leather', 'Oud'] },
      longevity: '10 hours',
      sillage: 'Strong',
      featured: true,
      collections: [col['for-him'], col['middle-eastern'], col.woody, col['decants-minis']],
      prices: [
        { size: '5ml Decant', mrp: 379, price: 299, stock: 45 },
        { size: '10ml Decant', mrp: 649, price: 519, stock: 30 },
        { size: '100ml', mrp: 4799, price: 3799, stock: 11 },
      ],
    },
    {
      name: 'Silk Magnolia',
      brand: brand['atelier-verse'],
      gender: 'women',
      family: 'Floral',
      concentration: 'EDP',
      notes: { top: ['Lychee', 'Aldehydes'], heart: ['Magnolia', 'Iris'], base: ['Cashmere wood', 'Musk'] },
      longevity: '7-8 hours',
      sillage: 'Soft to moderate',
      newArrival: true,
      collections: [col['for-her'], col['designer-edit'], col['new-arrivals'], col.floral],
      prices: [
        { size: '5ml Decant', mrp: 349, price: 279, stock: 38 },
        { size: '50ml', mrp: 4199, price: 3399, stock: 13 },
        { size: '100ml', mrp: 6499, price: 5199, stock: 8 },
      ],
    },
    {
      name: 'Amber Transit',
      brand: brand['oud-ember'],
      gender: 'unisex',
      family: 'Oriental',
      concentration: 'Parfum',
      notes: { top: ['Pink pepper'], heart: ['Labdanum', 'Benzoin'], base: ['Amber', 'Vanilla'] },
      longevity: '12 hours',
      sillage: 'Enormous',
      bestseller: true,
      collections: [col.unisex, col['niche-cabinet'], col.bestsellers, col['decants-minis']],
      prices: [
        { size: '5ml Decant', mrp: 599, price: 479, stock: 20 },
        { size: '10ml Decant', mrp: 999, price: 799, stock: 15 },
        { size: '50ml', mrp: 7999, price: 6499, stock: 6 },
      ],
    },
  ];

  const products = [];
  for (let i = 0; i < productDefs.length; i++) {
    const d = productDefs[i];
    const prefix = `AL${String(i + 1).padStart(2, '0')}`;
    products.push(
      await Product.create({
        name: d.name,
        slug: d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        brand: d.brand._id,
        description: `${d.name} is an AROMA LANE exclusive composition crafted for everyday luxury wear. Notes unfold from ${d.notes.top.join(', ')} into a heart of ${d.notes.heart.join(', ')}, settling on ${d.notes.base.join(', ')}.`,
        productType: 'perfume',
        gender: d.gender,
        fragranceFamily: d.family,
        concentration: d.concentration,
        notes: d.notes,
        longevity: d.longevity,
        sillage: d.sillage,
        seasons: ['All season'],
        occasions: ['Daily', 'Evening'],
        images: [
          { url: perfumeImages[i % perfumeImages.length], alt: d.name },
          { url: perfumeImages[(i + 3) % perfumeImages.length], alt: `${d.name} detail` },
        ],
        variants: variants(prefix, d.prices),
        collections: d.collections.map((c) => c._id),
        featured: !!d.featured,
        bestseller: !!d.bestseller,
        newArrival: !!d.newArrival,
        ratingAvg: 4.4 + (i % 5) * 0.1,
        ratingCount: 12 + i * 7,
      })
    );
  }

  const gift = await Product.create({
    name: 'Evening Edit Gift Set',
    slug: 'evening-edit-gift-set',
    brand: brand['velvet-hour']._id,
    description: 'Three 5ml vials curated for dusk-to-night wear, presented in an AROMA LANE gift sleeve.',
    productType: 'gift_set',
    gender: 'unisex',
    fragranceFamily: 'Mixed',
    concentration: 'Discovery',
    images: [{ url: perfumeImages[7], alt: 'Gift set' }],
    variants: variants('ALGIFT', [{ size: '3 x 5ml', mrp: 1799, price: 1299, stock: 40 }]),
    collections: [col['gift-sets']._id],
    bundleItems: [
      { name: 'Noir Circuit', sizeLabel: '5ml' },
      { name: 'Cacao Ember', sizeLabel: '5ml' },
      { name: 'Amber Transit', sizeLabel: '5ml' },
    ],
    featured: true,
    ratingAvg: 4.8,
    ratingCount: 21,
  });

  await Product.create({
    name: 'Complimentary Sample — Citrus Thread',
    slug: 'sample-citrus-thread',
    brand: brand['coastal-forme']._id,
    description: 'Complimentary 1.5ml sample.',
    productType: 'sample',
    gender: 'unisex',
    images: [{ url: perfumeImages[2], alt: 'Sample' }],
    variants: variants('ALSMP1', [{ size: '1.5ml', mrp: 0, price: 0, stock: 500 }]),
  });
  await Product.create({
    name: 'Complimentary Sample — Rose Quiet',
    slug: 'sample-rose-quiet',
    brand: brand['atelier-verse']._id,
    description: 'Complimentary 1.5ml sample.',
    productType: 'sample',
    gender: 'women',
    images: [{ url: perfumeImages[1], alt: 'Sample' }],
    variants: variants('ALSMP2', [{ size: '1.5ml', mrp: 0, price: 0, stock: 500 }]),
  });
  await Product.create({
    name: 'Complimentary Sample — Oud Whisper',
    slug: 'sample-oud-whisper',
    brand: brand['oud-ember']._id,
    description: 'Complimentary 1.5ml sample.',
    productType: 'sample',
    gender: 'men',
    images: [{ url: perfumeImages[0], alt: 'Sample' }],
    variants: variants('ALSMP3', [{ size: '1.5ml', mrp: 0, price: 0, stock: 500 }]),
  });

  // related links
  for (let i = 0; i < products.length; i++) {
    products[i].related = [products[(i + 1) % products.length]._id, products[(i + 2) % products.length]._id];
    await products[i].save();
  }
  gift.related = products.slice(0, 3).map((p) => p._id);
  await gift.save();

  await Banner.insertMany([
    {
      placement: 'hero',
      title: 'Find your lane',
      subtitle: 'Premium perfumes, honest decants, and gift sets — made for discovery.',
      ctaLabel: 'Shop bestsellers',
      href: '/collections/bestsellers',
      image: perfumeImages[0],
      sort: 1,
    },
    {
      placement: 'hero',
      title: 'Middle Eastern warmth',
      subtitle: 'Oud, saffron, and amber compositions for evening air.',
      ctaLabel: 'Explore collection',
      href: '/collections/middle-eastern',
      image: perfumeImages[3],
      sort: 2,
    },
    {
      placement: 'promo',
      title: 'Gift boxed edits',
      subtitle: 'Ready-to-wrap discovery sets from ₹1,299.',
      ctaLabel: 'View gift sets',
      href: '/collections/gift-sets',
      image: perfumeImages[7],
      sort: 3,
    },
    {
      placement: 'story',
      title: 'For Him',
      href: '/collections/for-him',
      image: perfumeImages[0],
      sort: 1,
    },
    {
      placement: 'story',
      title: 'For Her',
      href: '/collections/for-her',
      image: perfumeImages[1],
      sort: 2,
    },
    {
      placement: 'story',
      title: 'Decants',
      href: '/collections/decants-minis',
      image: perfumeImages[6],
      sort: 3,
    },
    {
      placement: 'story',
      title: 'Gifts',
      href: '/collections/gift-sets',
      image: perfumeImages[7],
      sort: 4,
    },
  ]);

  await Settings.create({
    key: 'store',
    testimonials: [
      { name: 'Ananya R.', quote: 'The decants arrived sealed and the longevity notes were spot on.', rating: 5 },
      { name: 'Kabir M.', quote: 'Checkout was smooth and the sample choice made trying new houses easy.', rating: 5 },
      { name: 'Meera S.', quote: 'Gift set packaging felt premium — kept for a wedding favour.', rating: 4 },
    ],
  });

  await Coupon.insertMany([
    {
      code: 'WELCOME10',
      type: 'percent',
      value: 10,
      minOrder: 999,
      maxDiscount: 500,
      usageLimit: 1000,
      active: true,
    },
    {
      code: 'FREESHIP',
      type: 'free_shipping',
      value: 0,
      minOrder: 499,
      active: true,
    },
    {
      code: 'FLAT200',
      type: 'fixed',
      value: 200,
      minOrder: 1499,
      active: true,
    },
  ]);

  await Page.insertMany([
    {
      slug: 'about',
      title: 'About AROMA LANE',
      body: 'AROMA LANE is a premium fragrance house and curated retailer focused on authentic bottles, carefully prepared decants, and gift-ready discovery sets. We write our own notes, source transparently, and never claim another store’s identity.',
    },
    {
      slug: 'shipping-policy',
      title: 'Shipping Policy',
      body: 'Orders usually dispatch within 24–48 hours. Free shipping applies above the threshold shown in the cart. Delivery timelines depend on pincode and carrier availability.',
    },
    {
      slug: 'return-refund-policy',
      title: 'Return & Refund Policy',
      body: 'Sealed retail bottles with a manufacturing defect or wrong item shipped can be raised within 48 hours of delivery. Opened decants and samples are not returnable for hygiene reasons.',
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      body: 'We collect account, order, and support data only to fulfil purchases and improve the store. Payment card data is handled by the payment provider — we never store full card numbers.',
    },
    {
      slug: 'terms',
      title: 'Terms & Conditions',
      body: 'By shopping at AROMA LANE you agree to accurate shipping details, our authenticity guarantee for listed product types, and fair-use of promotional offers.',
    },
  ]);

  await Faq.insertMany([
    { question: 'Are your products authentic?', answer: 'Yes. Retail bottles are sealed. Decants are filled from authentic bottles in dedicated equipment.', sort: 1 },
    { question: 'What is a decant?', answer: 'A smaller pour from a full bottle so you can try a fragrance before committing to a larger size.', sort: 2 },
    { question: 'When do free samples unlock?', answer: 'Choose complimentary samples once your cart subtotal (after discounts) crosses the sample threshold configured in store settings (default ₹2,000).', sort: 3 },
    { question: 'Do you offer COD?', answer: 'Partial COD is available when enabled: a small advance online, balance on delivery.', sort: 4 },
    { question: 'How do I track my order?', answer: 'Use Track Order with your order number and phone, or view orders from your account.', sort: 5 },
  ]);

  await Menu.create({
    key: 'header',
    items: [
      {
        label: 'Shop',
        href: '/collections/bestsellers',
        children: [
          { label: 'Bestsellers', href: '/collections/bestsellers' },
          { label: 'New arrivals', href: '/collections/new-arrivals' },
          { label: 'Decants & minis', href: '/collections/decants-minis' },
          { label: 'Gift sets', href: '/collections/gift-sets' },
        ],
      },
      {
        label: 'For Him',
        href: '/collections/for-him',
        children: [
          { label: 'All for him', href: '/collections/for-him' },
          { label: 'Woody', href: '/collections/woody' },
          { label: 'Aquatic', href: '/collections/aquatic' },
        ],
      },
      {
        label: 'For Her',
        href: '/collections/for-her',
        children: [
          { label: 'All for her', href: '/collections/for-her' },
          { label: 'Floral', href: '/collections/floral' },
          { label: 'Gourmand', href: '/collections/gourmand' },
        ],
      },
      {
        label: 'Collections',
        href: '/collections/middle-eastern',
        children: [
          { label: 'Middle Eastern', href: '/collections/middle-eastern' },
          { label: 'Designer edit', href: '/collections/designer-edit' },
          { label: 'Niche cabinet', href: '/collections/niche-cabinet' },
        ],
      },
      { label: 'Brands', href: '/brands', children: [] },
      { label: 'About', href: '/pages/about', children: [] },
    ],
  });

  await Menu.create({
    key: 'footer',
    items: [
      { label: 'About', href: '/pages/about', children: [] },
      { label: 'Contact', href: '/contact', children: [] },
      { label: 'FAQ', href: '/pages/faq', children: [] },
      { label: 'Track order', href: '/track', children: [] },
      { label: 'Shipping', href: '/pages/shipping-policy', children: [] },
      { label: 'Returns', href: '/pages/return-refund-policy', children: [] },
      { label: 'Privacy', href: '/pages/privacy-policy', children: [] },
      { label: 'Terms', href: '/pages/terms', children: [] },
    ],
  });

  console.log('[seed] Done');
}

const isDirect = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/seed.js');
if (isDirect) {
  connectDb()
    .then(seedAll)
    .then(() => disconnectDb())
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
