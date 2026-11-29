import { useEffect } from 'react';

export default function Seo({ title, description, jsonLd }) {
  useEffect(() => {
    document.title = title ? `${title} · AROMA LANE` : 'AROMA LANE';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = description || 'Premium perfumes, decants, and gift sets from AROMA LANE.';

    let script = document.getElementById('json-ld');
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.id = 'json-ld';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) script.remove();
  }, [title, description, jsonLd]);

  return null;
}
