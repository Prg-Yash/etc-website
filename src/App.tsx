import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CAFE_INFO, MARQUEE_WORDS, REAL_ASSETS } from './data/cafeData';
import { createInitialHero3DState, isRectClearOfObstacles, type Rect2D } from './utils/animationMath';
import { initHeroCoffeeScene } from './scene/heroCoffeeScene';
import { initNoodleVideoStage } from './scene/noodleVideoStage';
import { CafeEtcLogo } from './components/CafeEtcLogo';
import { HeroSection } from './components/HeroSection';
import { FoodAssemblySections } from './components/FoodAssemblySections';
import { MenuAndVisitSections } from './components/MenuAndVisitSections';

gsap.registerPlugin(ScrollTrigger);

const COMPACT_HERO_QUERY = '(max-width: 960px), (max-aspect-ratio: 11/10)';

const NAV_LINKS = [
  { href: '#story', label: 'Story' },
  { href: '#menu', label: 'Favourites' },
  { href: '#fullmenu', label: 'Menu' },
  { href: '#combos', label: 'Combos' },
  { href: '#visit', label: 'Visit' },
] as const;

export default function App() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    const onResizeClose = () => {
      if (window.innerWidth > 860) setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResizeClose);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResizeClose);
    };
  }, [mobileNavOpen]);

  const handleNavLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    setMobileNavOpen(false);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(href, { duration: 1.6 });
    } else {
      const target = document.querySelector(href);
      target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const compactHero = window.matchMedia(COMPACT_HERO_QUERY);
    const skipLoader = compactHero.matches || params.get('autostart') === '1';
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    setReducedMotion(rm);

    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string) => gsap.utils.toArray<T>(s);

    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      /* cursor */
      const curEl = $('.cur');
      const cx = gsap.quickTo('.cur', 'x', { duration: 0.25 });
      const cy = gsap.quickTo('.cur', 'y', { duration: 0.25 });
      const onMouseMove = (e: MouseEvent) => {
        cx(e.clientX);
        cy(e.clientY);
      };
      window.addEventListener('mousemove', onMouseMove);
      cleanups.push(() => window.removeEventListener('mousemove', onMouseMove));

      $$('a, .card, .big span, .mb .tabs button').forEach((el) => {
        const onEnter = () => curEl?.classList.add('big');
        const onLeave = () => curEl?.classList.remove('big');
        el.addEventListener('mouseenter', onEnter);
        el.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          el.removeEventListener('mouseenter', onEnter);
          el.removeEventListener('mouseleave', onLeave);
        });
      });

      /* floating doodles + mouse parallax */
      $$('.d').forEach((d) => {
        gsap.to(d, {
          y: 'random(-28,28)',
          rotation: 'random(-25,25)',
          duration: 'random(2.2,4)',
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
        const mx = gsap.quickTo(d, 'x', { duration: 0.9, ease: 'power3' });
        const depth = Number((d as HTMLElement).dataset.d || '25');
        const onParallax = (e: MouseEvent) =>
          mx((e.clientX / window.innerWidth - 0.5) * depth * -1.6);
        window.addEventListener('mousemove', onParallax);
        cleanups.push(() => window.removeEventListener('mousemove', onParallax));
      });

      /* ===== HERO 3D (Three.js with real latte-art & coffee bean assets) ===== */
      const S = createInitialHero3DState(rm || skipLoader);
      const glCanvas = $<HTMLCanvasElement>('#gl');
      const heroEl = $<HTMLElement>('.hero');
      const heroStage = $<HTMLElement>('.hero-art');
      const heroGL = glCanvas && heroStage
        ? initHeroCoffeeScene(glCanvas, heroStage, S, rm, compactHero)
        : null;
      if (heroGL) {
        cleanups.push(() => heroGL.dispose());
      }

      const heroIn = () => {
        gsap.fromTo(S, { drop: 1 }, { drop: 0, duration: 1.9, ease: 'bounce.out' });
        gsap.to(S, { bs: 1, duration: 1.8, delay: 0.4, ease: 'elastic.out(1,.6)' });
      };

      const noodleStage = $<HTMLElement>('.noodle-stage');
      const noodleVideo = !rm && noodleStage ? initNoodleVideoStage(noodleStage) : null;
      if (noodleVideo) cleanups.push(noodleVideo.dispose);

      /* combos reveal */
      const cm = $('.cm');
      if (cm) {
        const obs = new IntersectionObserver(
          (entries, observer) => {
            if (entries[0]?.isIntersecting) {
              cm.classList.add('in');
              observer.disconnect();
            }
          },
          { threshold: 0.15 }
        );
        obs.observe(cm);
        cleanups.push(() => obs.disconnect());
      }

      /* counters */
      $$<HTMLElement>('[data-n]').forEach((el) => {
        const o = { v: 0 };
        const t = Number(el.dataset.n || '0');
        const f = Number(el.dataset.f || '0');
        gsap.to(o, {
          v: t,
          duration: 2,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
          onUpdate: () => {
            el.textContent = o.v.toFixed(f);
          },
        });
      });

      /* tilt cards (fine pointers only so touch devices scroll smoothly without tilt jitter) */
      if (finePointer) {
        $$<HTMLElement>('.card').forEach((c) => {
          const onCardMove = (e: MouseEvent) => {
            const r = c.getBoundingClientRect();
            gsap.to(c, {
              rotationY: ((e.clientX - r.left) / r.width - 0.5) * 24,
              rotationX: -((e.clientY - r.top) / r.height - 0.5) * 24,
              duration: 0.4,
            });
          };
          const onCardLeave = () =>
            gsap.to(c, { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'elastic.out(1,.4)' });
          c.addEventListener('mousemove', onCardMove);
          c.addEventListener('mouseleave', onCardLeave);
          cleanups.push(() => {
            c.removeEventListener('mousemove', onCardMove);
            c.removeEventListener('mouseleave', onCardLeave);
          });
        });
      }

      /* footer letters */
      $$<HTMLElement>('.big span').forEach((s) => {
        const onBounce = () =>
          gsap.fromTo(
            s,
            { y: 0, rotate: 0 },
            { y: -60, rotate: 'random(-14,14)', duration: 0.3, yoyo: true, repeat: 1, ease: 'power2.out' }
          );
        s.addEventListener('mouseenter', onBounce);
        cleanups.push(() => s.removeEventListener('mouseenter', onBounce));
      });

      if (rm) {
        const loadEl = $('#load');
        if (loadEl) loadEl.style.display = 'none';
        $$('.cap li').forEach((l) => l.classList.add('on'));
        S.drop = 0;
        S.bs = 1;
        heroGL?.draw();
        return;
      }

      /* buttery smooth scrolling */
      const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 0.9 });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      const onRaf = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(onRaf);
      gsap.ticker.lagSmoothing(0);
      cleanups.push(() => {
        gsap.ticker.remove(onRaf);
        lenis.destroy();
        lenisRef.current = null;
      });

      $$<HTMLAnchorElement>('.cta').forEach((a) => {
        const onAnchorClick = (e: MouseEvent) => {
          const href = a.getAttribute('href');
          if (!href || !href.startsWith('#')) return;
          e.preventDefault();
          lenis.scrollTo(href, { duration: compactHero.matches ? 0.65 : 1.8 });
        };
        a.addEventListener('click', onAnchorClick);
        cleanups.push(() => a.removeEventListener('click', onAnchorClick));
      });

      /* red progress bar */
      gsap.to('.bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
        },
      });

      /* loader + hero reveal */
      if (skipLoader) {
        const loadEl = $('#load');
        if (loadEl) loadEl.style.display = 'none';
        S.drop = 0;
        S.bs = 1;
        heroGL?.requestRender();
      } else {
        gsap.set('.w i', { yPercent: 115, skewY: 10 });
        gsap.set('.sub, .cta, .badge, nav, .lg-badge', { opacity: 0 });
        gsap.set('.badge', { scale: 0.2, rotate: -120 });

        gsap
          .timeline()
          .to('.load .st i', { scale: 1, stagger: 0.25, duration: 0.5, ease: 'back.out(3)' }, 0.3)
          .from('.load b', { scale: 0.4, opacity: 0, duration: 0.8, ease: 'elastic.out(1,.5)' }, 0)
          .to('.load', { yPercent: -100, duration: 1, ease: 'power4.inOut' }, 1.6)
          .to('.w i', { yPercent: 0, skewY: 0, duration: 1.2, stagger: 0.15, ease: 'power4.out' }, 2.1)
          .to('.badge', { opacity: 1, scale: 1, rotate: 0, duration: 1.4, ease: 'elastic.out(1,.6)' }, 2.5)
          .to('.sub, .cta, nav, .lg-badge', { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, 2.7)
          .add(heroIn, 2.4);
      }

      /* Calm right-margin coffee cup companion collision guard (hoisted above heroScroll) */
      const flyEl = $<HTMLElement>('.fly');
      const obstacleEls = $$<HTMLElement>(
        'nav ul, .lg-badge, #story h2 span, #story p, #story .ch, #burgerSec, #noodles, .menu h3, .menu .lead, .menu .card, .mb h3, .mb .veg-line, .mb .tabs, .mb .list, .mb .note, .cm h3, .cm .cb, .cm h5, .cm .sw, .cm .note, .stats > div, .visit h3, .visit .visit-sub, .visit dl, .visit .btns, footer .big, footer small'
      );
      let fv = -1;
      const syncFlyCollision = () => {
        if (!flyEl || flyEl.classList.contains('gone') || fv <= 0 || window.innerWidth <= 900) {
          return;
        }
        const r = flyEl.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        const cupRect: Rect2D = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        const obstacles: Rect2D[] = [];
        for (let i = 0; i < obstacleEls.length; i++) {
          const ob = obstacleEls[i].getBoundingClientRect();
          if (ob.bottom < 0 || ob.top > window.innerHeight) continue;
          obstacles.push({ left: ob.left, top: ob.top, right: ob.right, bottom: ob.bottom });
        }
        const clear = isRectClearOfObstacles(cupRect, obstacles, 26);
        flyEl.classList.toggle('avoid', !clear);
      };

      const heroMedia = gsap.matchMedia();
      cleanups.push(() => heroMedia.revert());
      gsap.set('.fly', { autoAlpha: 0 });

      heroMedia.add({ compact: COMPACT_HERO_QUERY, always: '(min-width: 0px)' }, ({ conditions }) => {
        if (conditions?.compact) {
          fv = -1;
          if (heroEl && heroGL) {
            gsap.fromTo(S, { rotX: 0.22, burst: 0.12 }, {
              rotX: 0.56,
              rotY: 1.15,
              burst: 0.28,
              ease: 'none',
              onUpdate: heroGL.requestRender,
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: '60% top',
                scrub: true,
              },
            });
          }
          return;
        }

        fv = -1;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          onUpdate: () => heroGL?.requestRender(),
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: '+=3800',
            pin: true,
            anticipatePin: 1,
            refreshPriority: 1,
            scrub: 1,
            onUpdate: (s) => {
              const v = s.progress >= 1 ? 1 : 0;
              if (v !== fv) {
                fv = v;
                gsap.to('.fly', { autoAlpha: v, duration: 0.45, overwrite: 'auto' });
                if (v === 1) syncFlyCollision();
              }
            },
          },
        });
        tl.to('.w1', { xPercent: -18, duration: 10 }, 0)
          .to('.w2', { xPercent: 14, duration: 10 }, 0)
          .to('.w3', { xPercent: -12, duration: 10 }, 0)
          .fromTo(
            '.sub, .cta, .hint',
            { opacity: 1, y: 0 },
            { opacity: 0, y: -30, duration: 1.6, ease: 'power2.in', immediateRender: false },
            0
          )
          .fromTo(
            '.badge',
            { y: 0, rotation: 0, opacity: 1 },
            { y: -90, rotation: 120, opacity: 0, duration: 6, immediateRender: false },
            0
          )
          .to(S, { rotY: 0.6 + Math.PI * 3, duration: 10 }, 0)
          .to(S, { camZ: 5.8, duration: 3, ease: 'power2.inOut' }, 0)
          .to(S, { burst: 1, duration: 2.6, ease: 'power2.out' }, 2)
          .to(S, { rotX: 1.08, sc: 1.15, cen: 1, camZ: 5.5, duration: 3.2, ease: 'power3.inOut' }, 4.5)
          .to('.w', { opacity: 0, y: -26, duration: 2.2, ease: 'power2.inOut' }, 4.6)
          .to(S, { burst: 0.3, duration: 2.2, ease: 'power2.inOut' }, 7)
          .fromTo(
            '.end',
            { opacity: 0, y: 36 },
            { opacity: 1, y: 0, duration: 1.5, ease: 'power3.out', immediateRender: false },
            7.3
          );
      });

      /* marquee */
      const mqT = gsap.to('#mq', { xPercent: -25, ease: 'none', repeat: -1, duration: 22 });

      /* scroll-speed effects: marquee speeds up, headings stretch, drifting doodles */
      const sk = gsap.quickSetter('.menu h3, .visit h3, .stats b', 'skewY', 'deg');
      const bg = $$('.bgd svg').map((el, i) => ({
        q: gsap.quickSetter(el, 'y', 'px'),
        r: gsap.quickSetter(el, 'rotation', 'deg'),
        y: Math.random() * window.innerHeight,
        a: Math.random() * 360,
        k: 0.5 + i * 0.22,
      }));
      let sv = 0;
      const onTick = () => {
        const v = lenis.velocity;
        mqT.timeScale(mqT.timeScale() + (1 + gsap.utils.clamp(-6, 9, v * 0.6) - mqT.timeScale()) * 0.12);
        sv += (gsap.utils.clamp(-9, 9, v * -0.35) - sv) * 0.12;
        sk(sv);
        bg.forEach((b) => {
          b.y = gsap.utils.wrap(-120, window.innerHeight + 120, b.y - v * b.k * 1.4 - 0.25 * b.k);
          b.a += 0.25 + v * 0.15;
          b.q(b.y);
          b.r(b.a);
        });
      };
      gsap.ticker.add(onTick);
      cleanups.push(() => gsap.ticker.remove(onTick));

      /* Calm right-margin coffee cup companion that never zigzags over page content */
      gsap.ticker.add(syncFlyCollision);
      cleanups.push(() => gsap.ticker.remove(syncFlyCollision));

      gsap.set('.fly', { x: 0, y: '14vh', rotation: -4 });
      gsap.to('.fly .bob', {
        y: -7,
        rotation: 3,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        svgOrigin: '60 60',
      });
      gsap.to('.fly', {
        keyframes: [
          { y: '16vh', x: -6, rotation: 7 },
          { y: '22vh', x: 0, rotation: -6 },
          { y: '15vh', x: -8, rotation: 6 },
          { y: '20vh', x: 0, rotation: -5 },
          { y: '14vh', x: -4, rotation: 0 },
        ].map((k) => ({ ...k, ease: 'sine.inOut' })),
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: syncFlyCollision,
        },
      });
      gsap.to('.fly .stw', {
        y: -8,
        opacity: 0.25,
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: 0.35,
      });
      window.addEventListener('resize', syncFlyCollision);
      cleanups.push(() => window.removeEventListener('resize', syncFlyCollision));

      /* .fly hide triggers for #burgerSec & #noodles are registered below after pins are created */

      /* story: pinned, circles of colour grow over each other */
      const st = gsap.timeline({
        scrollTrigger: { trigger: '#story', start: 'top top', end: '+=3000', pin: true, scrub: true },
      });
      gsap.set('.p2, .p3', { clipPath: 'circle(0% at 50% 60%)' });
      st.from('.p1 h2 span', { yPercent: 110, rotate: 12, stagger: 0.12, duration: 0.6 }, 0)
        .from('.p1 .ch', { rotate: -180, scale: 0, duration: 0.8 }, 0)
        .to({}, { duration: 0.6 })
        .to('.p2', { clipPath: 'circle(150% at 50% 60%)', duration: 1.2, ease: 'power2.in' })
        .from('.p2 h2 span', { yPercent: 120, rotate: -14, stagger: 0.12, duration: 0.6 }, '-=.3')
        .from('.p2 .ch', { rotate: 180, scale: 0, duration: 0.8 }, '<')
        .to({}, { duration: 0.6 })
        .to('.p3', { clipPath: 'circle(150% at 50% 60%)', duration: 1.2, ease: 'power2.in' })
        .from('.p3 h2 span', { yPercent: 120, rotate: 12, stagger: 0.1, duration: 0.6 }, '-=.3')
        .from('.p3 .ch', { scale: 0, rotate: -90, duration: 0.8 }, '<')
        .to({}, { duration: 0.8 });

      /* food builds itself as you scroll */
      const mk = (sel: string, len: number) => {
        const t = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: sel,
            start: 'top top',
            end: '+=' + len,
            pin: true,
            anticipatePin: 1,
            scrub: true,
            onUpdate: (s) => {
              const now = s.progress * t.duration();
              $$(sel + ' .cap li').forEach((li, i) =>
                li.classList.toggle('on', now >= (t.labels['c' + i] ?? 1e9))
              );
            },
          },
        });
        return t;
      };

      /* Burger: exact same plate pop + 7 layer staggered drop from y:-420 -> 0 with back.out(1.15) */
      const bt = mk('#burgerSec', 3400);
      bt.from('#burgerSec .pl', { scale: 0.2, opacity: 0, svgOrigin: '200 390', duration: 0.6 });
      gsap.set('#burgerSec .L', { opacity: 0 });
      $$('#burgerSec .L').forEach((l, i) =>
        bt
          .fromTo(l, { y: -420 }, { y: 0, duration: 1.2, ease: 'back.out(1.15)' }, 0.6 + i * 0.9)
          .to(l, { opacity: 1, duration: 0.3, ease: 'none' }, 0.6 + i * 0.9)
          .addLabel('c' + i, 1.4 + i * 0.9)
      );
      bt.from('#burgerSec .stm', { opacity: 0, y: 24, duration: 1 }, 7.2)
        .to('#burgerSec .fig', { rotation: -4, scale: 1.05, duration: 1 }, 7.6)
        .to({}, { duration: 0.8 });

      const nt = noodleVideo ? mk('#noodles', 2800) : null;
      if (!nt) $$('#noodles .cap li').forEach((caption) => caption.classList.add('on'));
      const noodlePlayback = { time: 0 };
      const noodleDuration = 208 / 24;
      nt?.to(noodlePlayback, {
        time: noodleDuration,
        duration: noodleDuration,
        onUpdate: () => noodleVideo?.requestTime(noodlePlayback.time),
      })
        .addLabel('c0', 0)
        .addLabel('c1', 0.55)
        .addLabel('c2', 4.42)
        .addLabel('c3', 5.93)
        .addLabel('c4', 8.15);

      /* Keep floating cup continuously hidden across both #burgerSec and #noodles (zero transition gap) */
      ScrollTrigger.create({
        trigger: '#burgerSec',
        start: 'top 95%',
        end: () =>
          (nt?.scrollTrigger?.end ?? (($('#noodles')?.getBoundingClientRect().bottom ?? 0) + window.scrollY))
            + window.innerHeight * 0.9,
        onToggle: (t) => {
          $('.fly')?.classList.toggle('gone', t.isActive);
          if (!t.isActive) syncFlyCollision();
        },
      });

      /* menu */
      gsap.from('.menu h3', {
        yPercent: 30,
        opacity: 0,
        duration: 1,
        ease: 'power4.out',
        scrollTrigger: { trigger: '.menu', start: 'top 70%' },
      });
      gsap.from('.card', {
        y: 160,
        opacity: 0,
        rotate: () => gsap.utils.random(-14, 14),
        stagger: 0.18,
        duration: 1.1,
        ease: 'back.out(1.4)',
        scrollTrigger: { trigger: '.grid', start: 'top 85%' },
      });

      /* visit + footer */
      gsap.from('.visit h3', {
        xPercent: -20,
        opacity: 0,
        duration: 1.2,
        ease: 'power4.out',
        scrollTrigger: { trigger: '.visit', start: 'top 70%' },
      });
      gsap.from('.visit dl > div', {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        scrollTrigger: { trigger: '.visit dl', start: 'top 85%' },
      });
      gsap.from('.big span', {
        yPercent: 100,
        rotate: 'random(-20,20)',
        stagger: 0.12,
        duration: 1.2,
        ease: 'elastic.out(1,.5)',
        scrollTrigger: { trigger: 'footer', start: 'top 80%' },
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  const marqueeItems = [
    ...MARQUEE_WORDS,
    ...MARQUEE_WORDS,
    ...MARQUEE_WORDS,
    ...MARQUEE_WORDS,
  ];

  return (
    <>
      {/* Reusable decorative doodle SVG symbols */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <symbol
          id="cup"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 40h52v22a22 22 0 0 1-22 22h-8a22 22 0 0 1-22-22z" />
          <path d="M70 48h8a9 9 0 0 1 0 20h-9" />
          <path d="M34 12c-6 8 6 10 0 20M50 12c-6 8 6 10 0 20" />
        </symbol>
        <symbol
          id="heart"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinejoin="round"
        >
          <path d="M50 85C10 55 14 22 36 22c10 0 14 7 14 11 0-4 4-11 14-11 22 0 26 33-14 63z" />
        </symbol>
        <symbol
          id="bean"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        >
          <ellipse cx="50" cy="50" rx="26" ry="38" transform="rotate(35 50 50)" />
          <path d="M36 22c20 14-8 40 14 56" />
        </symbol>
        <symbol id="star" viewBox="0 0 100 100" fill="currentColor">
          <path d="M50 6l13 29 31 3-23 21 7 31-28-16-28 16 7-31L6 38l31-3z" />
        </symbol>
        <symbol
          id="spoon"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        >
          <ellipse cx="34" cy="34" rx="17" ry="22" transform="rotate(40 34 34)" />
          <path d="M48 50l36 36" />
        </symbol>
        <symbol
          id="bowl"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 50h80c0 24-16 38-40 38S10 74 10 50z" />
          <path d="M30 38c10-12 20 6 30-6s14 4 14 4M20 14l40 22M84 12L52 38" />
        </symbol>
      </svg>

      <div className="cur" aria-hidden="true" />
      <div className="bar" aria-hidden="true" />

      {/* Drifting background doodles */}
      <div className="bgd" aria-hidden="true">
        <svg style={{ left: '4%' }}>
          <use href="#bean" />
        </svg>
        <svg style={{ left: '20%' }}>
          <use href="#star" />
        </svg>
        <svg style={{ left: '36%' }}>
          <use href="#heart" />
        </svg>
        <svg style={{ left: '52%' }}>
          <use href="#cup" />
        </svg>
        <svg style={{ left: '67%' }}>
          <use href="#spoon" />
        </svg>
        <svg style={{ left: '82%' }}>
          <use href="#bean" />
        </svg>
        <svg style={{ left: '93%' }}>
          <use href="#star" />
        </svg>
      </div>

      {/* Real photographic flying coffee cup that travels down the page */}
      <svg className="fly" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <filter id="fsh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#1d1a17" floodOpacity=".3" />
          </filter>
        </defs>
        <g className="bob">
          <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".78">
            <path className="stw" d="M44 40c-9-9 9-14 0-26" />
            <path className="stw" d="M60 38c-9-9 9-14 0-28" />
            <path className="stw" d="M76 40c-9-9 9-14 0-26" />
          </g>
          <image
            href={REAL_ASSETS.heroCup}
            x="4"
            y="40"
            width="112"
            height="76"
            preserveAspectRatio="xMidYMid meet"
            filter="url(#fsh)"
          />
        </g>
      </svg>

      {/* Authentic Cafe ETC Loader */}
      <div className="load" id="load" aria-hidden="true">
        <div className="in">
          <span className="load-sub">Cafe</span>
          <b>ETC</b>
          <div className="st">
            <i>★</i>
            <i style={{ color: 'var(--y)' }}>★</i>
            <i>★</i>
          </div>
        </div>
      </div>

      {/* Real Cafe ETC circular emblem in authentic true colors (outside difference blend mode) */}
      <a
        className="lg-badge"
        href="#top"
        aria-label={`${CAFE_INFO.brandName} home`}
        onClick={(e) => handleNavLinkClick(e, '#top')}
      >
        <CafeEtcLogo className="lgm" showOuterRing={true} />
      </a>

      {/* Top Navigation */}
      <nav aria-label="Primary navigation">
        <a className="lg" href="#top" onClick={(e) => handleNavLinkClick(e, '#top')}>
          <span>{CAFE_INFO.brandName}</span>
        </a>
        <ul>
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={(e) => handleNavLinkClick(e, link.href)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={`nav-toggle${mobileNavOpen ? ' open' : ''}`}
          aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileNavOpen}
          aria-controls="mobile-drawer"
          onClick={() => setMobileNavOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      {/* Responsive Mobile Navigation Drawer */}
      <div
        id="mobile-drawer"
        className={`mob-nav${mobileNavOpen ? ' open' : ''}`}
        aria-hidden={!mobileNavOpen}
      >
        <div className="mob-nav-inner">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  tabIndex={mobileNavOpen ? 0 : -1}
                  onClick={(e) => handleNavLinkClick(e, link.href)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mob-nav-meta">
            <span>{CAFE_INFO.dietary} · Mulund West</span>
            <a
              href={CAFE_INFO.phoneHref}
              tabIndex={mobileNavOpen ? 0 : -1}
              className="mob-nav-call"
            >
              Call {CAFE_INFO.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      <main>
        <HeroSection />

        <div className="mq" aria-hidden="true">
          <div id="mq">
            {marqueeItems.flatMap((word, idx) => [
              <span key={`w-${idx}`}>{word}</span>,
              <span key={`s-${idx}`}>★</span>,
            ])}
          </div>
        </div>

        {/* Story section: Eat. Talk. Cherish. */}
        <section id="story">
          <div className="p p1">
            <h2>
              <span>E</span>
              <span>A</span>
              <span>T</span>
            </h2>
            <p>Hot, 100% pure veg, and made the way Mumbai likes it.</p>
            <svg className="ch" style={{ color: 'var(--r)' }} aria-hidden="true">
              <use href="#bowl" />
            </svg>
          </div>
          <div className="p p2">
            <h2>
              <span>T</span>
              <span>A</span>
              <span>L</span>
              <span>K</span>
            </h2>
            <p>Long tables, Mumbai Meri Jaan murals, loud laughs, one more round.</p>
            <svg className="ch" aria-hidden="true">
              <use href="#cup" />
            </svg>
          </div>
          <div className="p p3">
            <h2>
              <span>C</span>
              <span>H</span>
              <span>E</span>
              <span>R</span>
              <span>I</span>
              <span>S</span>
              <span>H</span>
            </h2>
            <p>The meals and Mulund evenings you keep thinking about.</p>
            <svg className="ch" aria-hidden="true">
              <use href="#heart" />
            </svg>
          </div>
        </section>

        <FoodAssemblySections />
        <MenuAndVisitSections reducedMotion={reducedMotion} />
      </main>
    </>
  );
}
