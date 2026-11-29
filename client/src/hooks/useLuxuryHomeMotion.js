import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Cinematic, slow luxury scroll choreography for the homepage.
 * Targets elements with data-lux attributes inside the root.
 */
export default function useLuxuryHomeMotion(rootRef, ready) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !ready) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const ease = 'power3.out';

      gsap.set(root.querySelectorAll('[data-lux="section"]'), { autoAlpha: 0, y: 72 });
      gsap.set(root.querySelectorAll('[data-lux="stagger"] > *'), { autoAlpha: 0, y: 64, scale: 0.96 });
      gsap.set(root.querySelectorAll('[data-lux="clip"]'), { clipPath: 'inset(18% 12% 18% 12%)', scale: 1.12 });
      gsap.set(root.querySelectorAll('[data-lux="stories"] > *'), { autoAlpha: 0, y: 28, scale: 0.86 });
      gsap.set(root.querySelectorAll('[data-lux="heading"]'), { autoAlpha: 0, y: 36 });
      gsap.set(root.querySelectorAll('[data-lux="rule"]'), { scaleX: 0, transformOrigin: 'left center', autoAlpha: 0 });
      gsap.set(root.querySelectorAll('[data-lux="promo-copy"]'), { autoAlpha: 0, y: 48 });

      // —— Hero: parallax image + rising copy scrubbed by scroll ——
      const hero = root.querySelector('[data-lux="hero"]');
      if (hero) {
        const media = hero.querySelector('[data-lux="hero-media"]');
        const veil = hero.querySelector('[data-lux="hero-veil"]');
        const copy = hero.querySelector('[data-lux="hero-copy"]');

        if (media) {
          gsap.fromTo(
            media,
            { scale: 1.22, yPercent: -4 },
            {
              scale: 1.02,
              yPercent: 14,
              ease: 'none',
              scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: 1.35,
              },
            }
          );
        }

        if (veil) {
          gsap.fromTo(
            veil,
            { opacity: 0.35 },
            {
              opacity: 0.92,
              ease: 'none',
              scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }

        if (copy) {
          gsap.fromTo(
            copy.children,
            { y: 64, autoAlpha: 0, filter: 'blur(10px)' },
            {
              y: 0,
              autoAlpha: 1,
              filter: 'blur(0px)',
              duration: 1.5,
              stagger: 0.16,
              ease,
              delay: 0.2,
            }
          );

          gsap.to(copy, {
            yPercent: -22,
            autoAlpha: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: '35% top',
              end: 'bottom top',
              scrub: 1.1,
            },
          });
        }
      }

      // —— Soft rise + fade for section blocks ——
      root.querySelectorAll('[data-lux="section"]').forEach((section) => {
        gsap.to(section, {
          autoAlpha: 1,
          y: 0,
          duration: 1.35,
          ease,
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        });
      });

      // —— Headings: elegant rise with tracking ——
      root.querySelectorAll('[data-lux="heading"]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 40, autoAlpha: 0, letterSpacing: '0.1em' },
          {
            y: 0,
            autoAlpha: 1,
            letterSpacing: '0.02em',
            duration: 1.3,
            ease,
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none none',
            },
          }
        );
      });

      // —— Staggered cards / tiles ——
      root.querySelectorAll('[data-lux="stagger"]').forEach((group) => {
        const items = group.children;
        if (!items.length) return;
        gsap.to(items, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 1.15,
          stagger: 0.12,
          ease,
          scrollTrigger: {
            trigger: group,
            start: 'top 84%',
            toggleActions: 'play none none none',
          },
        });
      });

      // —— Image clip reveals (editorial luxury) ——
      root.querySelectorAll('[data-lux="clip"]').forEach((el) => {
        gsap.to(el, {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      });

      // —— Parallax media layers ——
      root.querySelectorAll('[data-lux="parallax"]').forEach((el) => {
        const speed = Number(el.dataset.speed || 18);
        gsap.fromTo(
          el,
          { yPercent: -speed * 0.4 },
          {
            yPercent: speed * 0.55,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.25,
            },
          }
        );
      });

      // —— Story rings: cascade in ——
      const stories = root.querySelector('[data-lux="stories"]');
      if (stories) {
        gsap.to(stories.children, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.95,
          stagger: 0.08,
          ease,
          scrollTrigger: {
            trigger: stories,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        });
      }

      // —— Promo band: slow zoom while in view ——
      root.querySelectorAll('[data-lux="promo"]').forEach((promo) => {
        const img = promo.querySelector('[data-lux="promo-media"]');
        const copy = promo.querySelector('[data-lux="promo-copy"]');
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.28 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: promo,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.5,
              },
            }
          );
        }
        if (copy) {
          gsap.to(copy, {
            autoAlpha: 1,
            y: 0,
            duration: 1.35,
            ease,
            scrollTrigger: {
              trigger: promo,
              start: 'top 72%',
              toggleActions: 'play none none none',
            },
          });
        }
      });

      // —— Quote cards float up with delay ——
      root.querySelectorAll('[data-lux="quotes"] > *').forEach((q, i) => {
        gsap.fromTo(
          q,
          { y: 48, autoAlpha: 0, rotateX: 8 },
          {
            y: 0,
            autoAlpha: 1,
            rotateX: 0,
            duration: 1.1,
            delay: i * 0.1,
            ease,
            scrollTrigger: {
              trigger: q.parentElement,
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          }
        );
      });

      // —— Gold rule draw-in ——
      root.querySelectorAll('[data-lux="rule"]').forEach((rule) => {
        gsap.to(rule, {
          scaleX: 1,
          autoAlpha: 1,
          duration: 1.25,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: rule,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        });
      });
    }, root);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [rootRef, ready]);
}
