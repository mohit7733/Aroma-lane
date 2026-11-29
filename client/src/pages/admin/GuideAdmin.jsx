const chapters = [
  {
    title: '1. Open the admin',
    body: 'Go to /admin and sign in with the staff email. The dark bar on the left is the whole shop. “View store” opens the customer site in a new tab.',
  },
  {
    title: '2. What you can change without a developer',
    body: 'Every bottle, price, photo, menu, banner, page, FAQ, coupon, and the sentences on the homepage and product page. Shipping price, free-shipping limit, tax, and COD are under Shipping & payments.',
  },
  {
    title: '3. Add a perfume',
    body: 'Brands first, then Collections, then Products. On the product, tick Bestseller, New arrival, or Featured if it should appear in those homepage rows. Add each size (50ml, 10ml decant) with its own price and stock. Paste an image URL. Save.',
  },
  {
    title: '4. Homepage pictures',
    body: 'Banners → Hero is the big photo. Promo is the wide banner in the middle. Story is the round circles under the hero. Turn Active off to hide one without deleting it. The small label on the promo banner is the Eyebrow field.',
  },
  {
    title: '5. Homepage words',
    body: 'Words & menus → Homepage. Each box is one section: gifts, bestsellers, scent families, and so on. The bottles inside those sections are not typed here. They come from the product ticks and from collections.',
  },
  {
    title: '6. Which products show where',
    body: 'Bestsellers row: products ticked Bestseller. New arrivals row: ticked New arrival. For her / For him: Gender set to women or men. Gift row: Type set to gift set. Shop by mood: collections ticked Featured. Scent families: collection Kind set to Family. Brands row: every active brand.',
  },
  {
    title: '7. Menus',
    body: 'Words & menus → Menus. Top menu is the header. Footer links are the Explore column. Use a link like /collections/for-her or /pages/about. Add a dropdown only on the top menu.',
  },
  {
    title: '8. Product page promises',
    body: 'Words & menus → Product page. This is the authenticity box, the three small promises, the returns paragraph, and the “what are decants” points. The full legal page is still under Pages (slug return-refund-policy).',
  },
  {
    title: '9. Name, phone, and the gold ticker',
    body: 'Words & menus → Name & footer. Shop name, Arabic line, announcement bar, footer sentence, email, phone, and the scrolling promises. One promise per line.',
  },
  {
    title: '10. Money rules',
    body: 'Shipping & payments. Flat shipping, the cart total that makes shipping free, tax (0.18 means 18%), COD on or off, COD advance, and how many free samples unlock after a cart total. Customer quotes for the homepage are at the bottom of this screen.',
  },
  {
    title: '11. Orders and stock',
    body: 'Orders: open an order, change its status, record a refund. Inventory: type a SKU and the new stock number. A sale already reduces stock by itself.',
  },
  {
    title: '12. Pages, FAQs, coupons, reviews',
    body: 'Pages are About, shipping, returns, privacy, terms. The link is /pages/ and then the slug. FAQs show on the contact/help area. Coupons need a code the customer types at checkout. Reviews stay hidden until you press Approve.',
  },
];

export default function GuideAdmin() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl">Guide book</h1>
      <p className="mt-2 text-sm text-muted">
        How to run AROMA LANE from this panel. A printable copy is also at{' '}
        <a className="text-secondary underline" href="/admin-guidebook.html" target="_blank" rel="noreferrer">
          /admin-guidebook.html
        </a>
        .
      </p>
      <div className="mt-8 space-y-4">
        {chapters.map((chapter) => (
          <article key={chapter.title} className="border border-border bg-surface p-5">
            <h2 className="font-display text-2xl">{chapter.title}</h2>
            <p className="mt-2 text-sm leading-7 text-muted">{chapter.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
