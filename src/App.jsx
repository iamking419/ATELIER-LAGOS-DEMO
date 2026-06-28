import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ShoppingBag, Search, X, Menu, ChevronRight, Plus, Minus, Trash2, Sun, Moon, ArrowUpRight } from 'lucide-react';

// ─── MOBILE DETECTION ─────────────────────────────────────────────────────────
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
};

// ─── FONTS ───────────────────────────────────────────────────────────────────
const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Outfit:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --black: #0A0A0A;
      --ivory: #F5F0E8;
      --gold: #C9A96E;
      --gold-light: #E8D5A3;
      --charcoal: #1A1A1A;
      --mist: #6B6B6B;
      --white: #FAFAFA;
    }

    html { scroll-behavior: smooth; }

    body {
      font-family: 'Outfit', sans-serif;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }

    .display { font-family: 'Cormorant Garamond', serif; }

    ::-webkit-scrollbar { width: 2px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--gold); border-radius: 2px; }

    ::selection { background: var(--gold); color: var(--black); }

    @media (hover: hover) and (pointer: fine) {
      * { cursor: none !important; }
    }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(40px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }

    @keyframes ticker {
      0%   { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }

    @keyframes shimmer {
      0%   { background-position: -200% center; }
      100% { background-position: 200% center; }
    }

    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.92); }
      to   { opacity: 1; transform: scale(1); }
    }

    @keyframes slideRight {
      from { transform: translateX(-100%); }
      to   { transform: translateX(0); }
    }

    @keyframes hamburgerTop {
      from { transform: rotate(0) translateY(0); }
      to { transform: rotate(45deg) translateY(10px); }
    }

    @keyframes hamburgerMiddle {
      from { opacity: 1; }
      to { opacity: 0; }
    }

    @keyframes hamburgerBottom {
      from { transform: rotate(0) translateY(0); }
      to { transform: rotate(-45deg) translateY(-10px); }
    }

    @keyframes pulse-glow {
      0%, 100% { box-shadow: 0 0 0 0 rgba(201, 169, 110, 0.3); }
      50%       { box-shadow: 0 0 0 8px rgba(201, 169, 110, 0); }
    }

    @keyframes slideDownMobile {
      from { transform: translateY(-100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    .reveal {
      opacity: 0;
      transform: translateY(48px);
      transition: opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1);
    }
    .reveal.visible { opacity: 1; transform: translateY(0); }

    .reveal-fast {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.6s cubic-bezier(0.16,1,0.3,1), transform 0.6s cubic-bezier(0.16,1,0.3,1);
    }
    .reveal-fast.visible { opacity: 1; transform: translateY(0); }

    .magnetic { transition: transform 0.3s cubic-bezier(0.16,1,0.3,1); }

    .line-draw {
      position: relative;
      overflow: hidden;
    }
    .line-draw::after {
      content: '';
      position: absolute;
      bottom: 0; left: 0;
      width: 0; height: 1px;
      background: currentColor;
      transition: width 0.4s cubic-bezier(0.16,1,0.3,1);
    }
    .line-draw:hover::after { width: 100%; }

    .gold-shimmer {
      background: linear-gradient(90deg, var(--gold) 25%, var(--gold-light) 50%, var(--gold) 75%);
      background-size: 200% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: shimmer 3s linear infinite;
    }

    .product-card:hover .product-overlay { opacity: 1; }
    .product-card:hover .product-img { transform: scale(1.08); }
    .product-card:hover .product-name { letter-spacing: 0.12em; }

    .modal-enter { animation: scaleIn 0.4s cubic-bezier(0.16,1,0.3,1); }
    .drawer-enter { animation: slideRight 0.5s cubic-bezier(0.16,1,0.3,1); }

    @media (prefers-reduced-motion: reduce) {
      .reveal, .reveal-fast { transition: opacity 0.3s; transform: none; }
    }

    @media (max-width: 767px) {
      .hamburger-line.open:nth-child(1) { animation: hamburgerTop 0.3s forwards; }
      .hamburger-line.open:nth-child(2) { animation: hamburgerMiddle 0.3s forwards; }
      .hamburger-line.open:nth-child(3) { animation: hamburgerBottom 0.3s forwards; }
    }
  `}</style>
);

// ─── CUSTOM CURSOR ────────────────────────────────────────────────────────────
const Cursor = ({ isDark, isMobile }) => {
  const dot = useRef(null);
  const ring = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const ringPos = useRef({ x: 0, y: 0 });
  const [hov, setHov] = useState(false);
  const [txt, setTxt] = useState('');
  const raf = useRef(null);

  useEffect(() => {
    if (isMobile) return;

    const move = (e) => { pos.current = { x: e.clientX, y: e.clientY }; };
    const enter = (e) => {
      setHov(true);
      setTxt(e.target.dataset.cursor || '');
    };
    const leave = () => { setHov(false); setTxt(''); };

    window.addEventListener('mousemove', move, { passive: true });

    const els = document.querySelectorAll('button, a, [data-cursor]');
    els.forEach(el => {
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mouseleave', leave);
    });

    const lerp = (a, b, t) => a + (b - a) * t;

    const animate = () => {
      ringPos.current.x = lerp(ringPos.current.x, pos.current.x, 0.12);
      ringPos.current.y = lerp(ringPos.current.y, pos.current.y, 0.12);

      if (dot.current) {
        dot.current.style.transform = `translate(${pos.current.x - 3}px, ${pos.current.y - 3}px)`;
      }
      if (ring.current) {
        const s = hov ? 48 : 24;
        ring.current.style.transform = `translate(${ringPos.current.x - s/2}px, ${ringPos.current.y - s/2}px)`;
        ring.current.style.width = `${s}px`;
        ring.current.style.height = `${s}px`;
      }
      raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', move);
      els.forEach(el => {
        el.removeEventListener('mouseenter', enter);
        el.removeEventListener('mouseleave', leave);
      });
      cancelAnimationFrame(raf.current);
    };
  }, [hov, isMobile]);

  if (isMobile) return null;

  const col = isDark ? '#F5F0E8' : '#0A0A0A';

  return (
    <>
      <div ref={dot} style={{
        position: 'fixed', top: 0, left: 0, width: 6, height: 6,
        borderRadius: '50%', background: 'var(--gold)',
        pointerEvents: 'none', zIndex: 9999, willChange: 'transform',
      }} />
      <div ref={ring} style={{
        position: 'fixed', top: 0, left: 0,
        borderRadius: '50%', border: `1px solid ${col}`,
        opacity: 0.6,
        pointerEvents: 'none', zIndex: 9998, willChange: 'transform',
        transition: 'width 0.3s, height 0.3s, opacity 0.3s',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {txt && (
          <span style={{ fontSize: 8, color: col, fontFamily: 'Outfit', letterSpacing: '0.1em', whiteSpace: 'nowrap', opacity: hov ? 1 : 0, transition: 'opacity 0.2s' }}>
            {txt}
          </span>
        )}
      </div>
    </>
  );
};

// ─── REVEAL HOOK ─────────────────────────────────────────────────────────────
const useReveal = (delay = 0) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setTimeout(() => el.classList.add('visible'), delay);
        obs.unobserve(el);
      }
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);
  return ref;
};

const Reveal = ({ children, delay = 0, fast = false, style = {} }) => {
  const ref = useReveal(delay);
  return <div ref={ref} className={fast ? 'reveal-fast' : 'reveal'} style={style}>{children}</div>;
};

// ─── DATA ─────────────────────────────────────────────────────────────────────
const products = [
  { id: 1, name: 'Royal Noir Agbada', subtitle: 'The Sovereign Collection', price: 245000, category: 'agbada',
    image: 'https://files.catbox.moe/p5c5bp.jpeg',
    colors: ['Midnight Black', 'Deep Navy', 'Onyx Charcoal'], sizes: ['S','M','L','XL'] },
  { id: 2, name: 'Midnight Senator', subtitle: 'The Executive Line', price: 135000, category: 'senator',
    image: 'https://files.catbox.moe/xcsoh6.jpeg',
    colors: ['Black', 'Slate Blue', 'Graphite'], sizes: ['S','M','L','XL'] },
  { id: 3, name: 'Heritage Kaftan', subtitle: 'Cultural Reimagined', price: 95000, category: 'kaftan',
    image: 'https://files.catbox.moe/evwcmn.jpeg',
    colors: ['Champagne', 'Ivory', 'Sand Dune'], sizes: ['XS','S','M','L'] },
  { id: 4, name: 'Imperial White Agbada', subtitle: 'The Sovereign Collection', price: 295000, category: 'agbada',
    image: 'https://files.catbox.moe/prijxd.jpeg',
    colors: ['Pure Ivory', 'Cream White', 'Pearl'], sizes: ['S','M','L','XL'] },
  { id: 5, name: 'Signature Executive', subtitle: 'The Power Suit', price: 180000, category: 'executive',
    image: 'https://files.catbox.moe/03sxht.jpeg',
    colors: ['Jet Black', 'Charcoal', 'Storm Grey'], sizes: ['S','M','L','XL'] },
  { id: 6, name: 'Essence Collection', subtitle: 'Lagos After Dark', price: 75000, category: 'casual',
    image: 'https://files.catbox.moe/lkda9p.jpeg',
    colors: ['Black', 'White Smoke', 'Titanium'], sizes: ['XS','S','M','L','XL'] },
];

const campaigns = [
  { id: 1, name: 'LAGOS AFTER DARK', year: '2025', image: 'https://files.catbox.moe/cg1ba3.jpeg', desc: 'Where the city becomes a runway after midnight.' },
  { id: 2, name: 'THE MODERN KING', year: '2024', image: 'https://files.catbox.moe/f9q26b.jpeg', desc: 'Power redefined for the African renaissance.' },
  { id: 3, name: 'HERITAGE REIMAGINED', year: '2024', image: 'https://files.catbox.moe/k3ndvs.jpeg', desc: 'Rooted in culture, reaching toward the sky.' },
];

// ─── TICKER ───────────────────────────────────────────────────────────────────
const Ticker = ({ isDark }) => {
  const items = ['HANDCRAFTED IN LAGOS', 'EST. 2019', 'MODERN AFRICAN LUXURY', 'MADE TO ORDER', 'VICTORIA ISLAND ATELIER', 'GLOBALLY SHIPPED'];
  const repeated = [...items, ...items];
  const bg = isDark ? 'var(--black)' : 'var(--ivory)';
  const txt = isDark ? 'var(--gold)' : 'var(--gold)';

  return (
    <div style={{ background: bg, borderTop: '1px solid rgba(201,169,110,0.2)', borderBottom: '1px solid rgba(201,169,110,0.2)', padding: '12px 0', overflow: 'hidden' }}>
      <div style={{ display: 'flex', animation: 'ticker 28s linear infinite', width: 'max-content' }}>
        {repeated.map((item, i) => (
          <span key={i} style={{ fontFamily: 'Outfit', fontSize: 10, letterSpacing: '0.3em', color: txt, padding: '0 40px', whiteSpace: 'nowrap' }}>
            {item} <span style={{ opacity: 0.4, margin: '0 8px' }}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

// ─── HEADER ───────────────────────────────────────────────────────────────────
const Header = ({ page, setPage, cartOpen, setCartOpen, searchOpen, setSearchOpen, cart, isDark, setIsDark, isMobile }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const count = cart.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const bg = isDark
    ? scrolled ? 'rgba(10,10,10,0.97)' : 'transparent'
    : scrolled ? 'rgba(245,240,232,0.97)' : 'transparent';

  const col = isDark ? 'var(--ivory)' : 'var(--black)';

  const handleNavClick = (navPage) => {
    setPage(navPage);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header style={{
        position: 'fixed', top: 0, width: '100%', zIndex: 900,
        background: bg, backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? `1px solid ${isDark ? 'rgba(201,169,110,0.15)' : 'rgba(0,0,0,0.06)'}` : 'none',
        transition: 'background 0.6s ease, backdrop-filter 0.6s ease, border 0.6s ease',
      }}>
        <div style={{
          maxWidth: 1400, margin: '0 auto', padding: isMobile ? '0 20px' : '0 40px',
          height: isMobile ? 64 : 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          {/* Logo */}
          <button onClick={() => handleNavClick('home')} style={{ background: 'none', border: 'none', color: col, flex: isMobile ? 1 : 'initial' }}>
            <div className="display" style={{ fontSize: isMobile ? 14 : 20, letterSpacing: '0.25em', lineHeight: 1, fontWeight: 300 }}>
              {isMobile ? 'AL' : 'ATELIER'}<br />
              <span style={{ fontSize: isMobile ? 7 : 10, letterSpacing: '0.5em', color: 'var(--gold)' }}>
                {isMobile ? 'LGS' : 'LAGOS'}
              </span>
            </div>
          </button>

          {!isMobile && (
            <nav style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
              {['HOME','COLLECTION','CAMPAIGN','ABOUT','CONTACT'].map(n => (
                <button key={n} onClick={() => setPage(n.toLowerCase())} className="line-draw" style={{
                  background: 'none', border: 'none', color: col,
                  fontSize: 10, letterSpacing: '0.2em',
                  opacity: page === n.toLowerCase() ? 1 : 0.45,
                  fontFamily: 'Outfit', fontWeight: 500,
                  transition: 'opacity 0.3s',
                  paddingBottom: 2,
                }}>
                  {n}
                </button>
              ))}
            </nav>
          )}

          {/* Icons */}
          <div style={{ display: 'flex', gap: isMobile ? 4 : 8, alignItems: 'center' }}>
            {!isMobile && (
              <button onClick={() => setSearchOpen(true)} aria-label="Search" style={{
                background: 'none', border: 'none', color: col,
                padding: '10px', borderRadius: '50%',
                transition: 'background 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              ><Search size={17} /></button>
            )}

            <button onClick={() => setIsDark(!isDark)} aria-label="Theme" style={{
              background: 'none', border: 'none', color: col,
              padding: '10px', borderRadius: '50%',
              transition: 'background 0.2s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              {isDark ? <Sun size={isMobile ? 18 : 17} /> : <Moon size={isMobile ? 18 : 17} />}
            </button>

            <button onClick={() => setCartOpen(true)} style={{
              background: 'none', border: 'none', color: col,
              padding: '10px', borderRadius: '50%', position: 'relative',
              transition: 'background 0.2s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <ShoppingBag size={isMobile ? 18 : 17} />
              {count > 0 && (
                <span style={{
                  position: 'absolute', top: 6, right: 6,
                  width: 14, height: 14, borderRadius: '50%',
                  background: 'var(--gold)', color: 'var(--black)',
                  fontSize: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Outfit', fontWeight: 600, animation: 'pulse-glow 2s infinite',
                }}>{count}</span>
              )}
            </button>

            {isMobile && (
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Menu" style={{
                background: 'none', border: 'none', color: col,
                padding: '10px', borderRadius: '50%',
              }}>
                <Menu size={20} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMobile && mobileMenuOpen && (
        <div style={{
          position: 'fixed', top: 64, left: 0, right: 0, zIndex: 890,
          background: isDark ? 'rgba(10,10,10,0.98)' : 'rgba(245,240,232,0.98)',
          borderBottom: `1px solid ${isDark ? 'rgba(201,169,110,0.15)' : 'rgba(0,0,0,0.06)'}`,
          backdropFilter: 'blur(20px)',
          animation: 'slideDownMobile 0.3s cubic-bezier(0.16,1,0.3,1)',
        }}>
          <nav style={{ display: 'flex', flexDirection: 'column', padding: '12px 0' }}>
            {['HOME', 'COLLECTION', 'CAMPAIGN', 'ABOUT', 'CONTACT'].map(n => (
              <button key={n} onClick={() => handleNavClick(n.toLowerCase())} style={{
                background: 'none', border: 'none', color: col,
                padding: '16px 20px', fontSize: 12, letterSpacing: '0.2em',
                fontFamily: 'Outfit', fontWeight: 500, textAlign: 'left',
                borderBottom: `1px solid ${isDark ? 'rgba(201,169,110,0.08)' : 'rgba(0,0,0,0.04)'}`,
                opacity: page === n.toLowerCase() ? 1 : 0.6,
                transition: 'opacity 0.3s, background 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                {n}
              </button>
            ))}
            <button onClick={() => { setSearchOpen(true); setMobileMenuOpen(false); }} style={{
              background: 'none', border: 'none', color: col,
              padding: '16px 20px', fontSize: 12, letterSpacing: '0.2em',
              fontFamily: 'Outfit', fontWeight: 500, textAlign: 'left',
              borderTop: `1px solid ${isDark ? 'rgba(201,169,110,0.08)' : 'rgba(0,0,0,0.04)'}`,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <Search size={14} /> SEARCH
            </button>
          </nav>
        </div>
      )}
    </>
  );
};

// ─── HERO ─────────────────────────────────────────────────────────────────────
const Hero = ({ setPage, isDark, isMobile }) => {
  const [loaded, setLoaded] = useState(false);
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);

  useEffect(() => {
    setTimeout(() => setLoaded(true), 100);
    if (isMobile) return;
    const fn = (e) => {
      setMouseX((e.clientX / window.innerWidth - 0.5) * 20);
      setMouseY((e.clientY / window.innerHeight - 0.5) * 20);
    };
    window.addEventListener('mousemove', fn, { passive: true });
    return () => window.removeEventListener('mousemove', fn);
  }, [isMobile]);

  const bg = isDark ? 'var(--black)' : '#EEE9DF';
  const padding = isMobile ? '0 20px' : '0 80px';

  return (
    <section style={{ position: 'relative', height: isMobile ? '100vh' : '100vh', minHeight: 600, overflow: 'hidden', background: bg }}>
      {/* Parallax image */}
      <div style={{
        position: 'absolute', inset: 0,
        transform: `translate(${!isMobile ? mouseX * 0.3 : 0}px, ${!isMobile ? mouseY * 0.3 : 0}px) scale(1.08)`,
        transition: 'transform 0.8s cubic-bezier(0.16,1,0.3,1)',
        willChange: 'transform',
      }}>
        <img
          src="https://files.catbox.moe/a2infv.jpeg"
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: isDark ? 0.18 : 0.12 }}
        />
      </div>

      {/* Gold gradient orb */}
      <div style={{
        position: 'absolute', top: '20%', right: '8%',
        width: isMobile ? 300 : 600, height: isMobile ? 300 : 600, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(201,169,110,0.12) 0%, transparent 70%)',
        transform: `translate(${!isMobile ? mouseX * 0.5 : 0}px, ${!isMobile ? mouseY * 0.5 : 0}px)`,
        transition: 'transform 1.2s cubic-bezier(0.16,1,0.3,1)',
        pointerEvents: 'none',
      }} />

      {/* Content */}
      <div style={{
        position: 'relative', zIndex: 2, height: '100%',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding,
        maxWidth: 1400, margin: '0 auto',
      }}>
        <div style={{ maxWidth: isMobile ? '100%' : 900 }}>
          {/* Eyebrow */}
          <div style={{
            opacity: loaded ? 1 : 0, transform: loaded ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.8s 0.2s, transform 0.8s 0.2s cubic-bezier(0.16,1,0.3,1)',
            display: 'flex', alignItems: 'center', gap: isMobile ? 12 : 16, marginBottom: isMobile ? 20 : 32,
          }}>
            <div style={{ width: isMobile ? 20 : 40, height: 1, background: 'var(--gold)' }} />
            <span style={{ fontFamily: 'Outfit', fontSize: isMobile ? 8 : 10, letterSpacing: '0.4em', color: 'var(--gold)', fontWeight: 500 }}>
              EST. 2019 · LAGOS
            </span>
          </div>

          {/* Main headline */}
          <h1 className="display" style={{
            fontWeight: 300, lineHeight: 0.9, letterSpacing: '-0.01em',
            color: isDark ? 'var(--ivory)' : 'var(--black)',
            opacity: loaded ? 1 : 0, transform: loaded ? 'translateY(0)' : 'translateY(60px)',
            transition: 'opacity 1s 0.4s, transform 1s 0.4s cubic-bezier(0.16,1,0.3,1)',
          }}>
            <span style={{ display: 'block', fontSize: isMobile ? 'clamp(40px, 10vw, 80px)' : 'clamp(72px, 10vw, 160px)' }}>ATELIER</span>
            <span style={{ display: 'block', fontSize: isMobile ? 'clamp(40px, 10vw, 80px)' : 'clamp(72px, 10vw, 160px)', WebkitTextStroke: isDark ? '1px rgba(245,240,232,0.3)' : '1px rgba(10,10,10,0.25)', color: 'transparent' }}>
              LAGOS
            </span>
          </h1>

          {/* Subtitle */}
          <p style={{
            fontFamily: 'Outfit', fontWeight: 300, fontSize: isMobile ? '14px' : 'clamp(14px, 1.5vw, 18px)',
            color: isDark ? 'rgba(245,240,232,0.5)' : 'rgba(10,10,10,0.45)',
            marginTop: isMobile ? 24 : 40, maxWidth: 440, lineHeight: 1.7, letterSpacing: '0.05em',
            opacity: loaded ? 1 : 0, transform: loaded ? 'translateY(0)' : 'translateY(30px)',
            transition: 'opacity 0.9s 0.7s, transform 0.9s 0.7s cubic-bezier(0.16,1,0.3,1)',
          }}>
            Modern African luxury for the next generation of kings. Handcrafted in Victoria Island.
          </p>

          {/* CTAs */}
          <div style={{
            display: 'flex', gap: 12, marginTop: isMobile ? 32 : 56, flexWrap: 'wrap',
            opacity: loaded ? 1 : 0, transform: loaded ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.8s 0.95s, transform 0.8s 0.95s cubic-bezier(0.16,1,0.3,1)',
          }}>
            <button onClick={() => setPage('collection')} style={{
              background: 'var(--gold)', color: 'var(--black)',
              border: 'none', padding: isMobile ? '14px 24px' : '18px 40px',
              fontFamily: 'Outfit', fontSize: isMobile ? 9 : 10, letterSpacing: '0.2em', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 8,
              transition: 'transform 0.3s, box-shadow 0.3s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(201,169,110,0.4)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              EXPLORE {!isMobile && 'COLLECTION'} <ArrowUpRight size={isMobile ? 12 : 14} />
            </button>
            {!isMobile && (
              <button onClick={() => setPage('campaign')} style={{
                background: 'none', border: `1px solid ${isDark ? 'rgba(245,240,232,0.25)' : 'rgba(10,10,10,0.2)'}`,
                color: isDark ? 'var(--ivory)' : 'var(--black)',
                padding: '18px 40px',
                fontFamily: 'Outfit', fontSize: 10, letterSpacing: '0.2em', fontWeight: 500,
                transition: 'border-color 0.3s, background 0.3s',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.color = 'var(--gold)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = isDark ? 'rgba(245,240,232,0.25)' : 'rgba(10,10,10,0.2)'; e.currentTarget.style.color = isDark ? 'var(--ivory)' : 'var(--black)'; }}
              >
                VIEW CAMPAIGNS
              </button>
            )}
          </div>
        </div>

        {/* Scroll cue */}
        {!isMobile && (
          <div style={{
            position: 'absolute', bottom: 48, left: 80,
            display: 'flex', alignItems: 'center', gap: 16,
            opacity: loaded ? 0.4 : 0, transition: 'opacity 0.8s 1.4s',
          }}>
            <div style={{
              width: 1, height: 60, background: isDark ? 'var(--ivory)' : 'var(--black)',
              animation: 'scaleIn 1.5s infinite',
            }} />
            <span style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.3em', color: isDark ? 'var(--ivory)' : 'var(--black)', writingMode: 'vertical-rl' }}>
              SCROLL
            </span>
          </div>
        )}

        {/* Stats */}
        <div style={{
          position: 'absolute', bottom: isMobile ? 24 : 48, right: isMobile ? 20 : 80,
          display: 'flex', gap: isMobile ? 24 : 48,
          opacity: loaded ? 1 : 0, transition: 'opacity 0.8s 1.2s',
        }}>
          {[['200+', 'CRAFTED'], ['6', 'YEARS'], ['100%', 'MADE']].map(([n, l]) => (
            <div key={l} style={{ textAlign: 'right' }}>
              <div className="display" style={{ fontSize: isMobile ? 20 : 28, fontWeight: 300, color: 'var(--gold)' }}>{n}</div>
              <div style={{ fontFamily: 'Outfit', fontSize: isMobile ? 7 : 9, letterSpacing: '0.2em', color: isDark ? 'rgba(245,240,232,0.4)' : 'rgba(10,10,10,0.4)', marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
const ProductCard = ({ product, onSelect, isDark, delay = 0, isMobile }) => {
  const ref = useReveal(delay);
  const [hov, setHov] = useState(false);

  return (
    <div ref={ref} className="reveal product-card"
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      onClick={() => onSelect(product)} data-cursor="VIEW"
      style={{ cursor: isMobile ? 'auto' : 'none' }}
    >
      {/* Image */}
      <div style={{ aspectRatio: '3/4', overflow: 'hidden', position: 'relative', background: isDark ? '#141414' : '#EDEAE3' }}>
        <img
          src={product.image}
          alt={product.name}
          className="product-img"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', transition: 'transform 0.9s cubic-bezier(0.16,1,0.3,1)', display: 'block' }}
        />
        <div className="product-overlay" style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)',
          opacity: 0, transition: 'opacity 0.5s',
          display: 'flex', alignItems: 'flex-end', padding: 24,
        }}>
          <span style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.25em', color: 'white', fontWeight: 500 }}>QUICK VIEW ↗</span>
        </div>
        {/* Gold corner accent */}
        <div style={{
          position: 'absolute', top: 0, right: 0,
          width: 0, height: 0,
          borderLeft: isMobile ? '20px solid transparent' : '40px solid transparent',
          borderTop: isMobile ? `20px solid var(--gold)` : `40px solid var(--gold)`,
          opacity: hov || isMobile ? 1 : 0, transition: 'opacity 0.3s',
        }} />
      </div>

      {/* Info */}
      <div style={{ padding: '20px 0 8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.2em', color: 'var(--gold)', marginBottom: 4, fontWeight: 500 }}>
              {product.subtitle}
            </p>
            <h3 className="product-name display" style={{
              fontSize: isMobile ? 14 : 18, fontWeight: 400,
              color: isDark ? 'var(--ivory)' : 'var(--black)',
              transition: 'letter-spacing 0.4s cubic-bezier(0.16,1,0.3,1)',
              letterSpacing: '0.04em',
            }}>
              {product.name}
            </h3>
          </div>
          <div className="display" style={{ fontSize: isMobile ? 13 : 16, color: isDark ? 'rgba(245,240,232,0.6)' : 'rgba(10,10,10,0.55)', fontWeight: 300, fontStyle: 'italic', whiteSpace: 'nowrap' }}>
            ₦{(product.price / 1000).toFixed(0)}k
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── SEARCH ───────────────────────────────────────────────────────────────────
const SearchOverlay = ({ isOpen, onClose, onSelect, isDark, isMobile }) => {
  const [q, setQ] = useState('');
  const inp = useRef(null);
  const results = products.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) || p.category.includes(q.toLowerCase()));

  useEffect(() => { if (isOpen) { setQ(''); setTimeout(() => inp.current?.focus(), 100); } }, [isOpen]);

  if (!isOpen) return null;
  const bg = isDark ? 'rgba(10,10,10,0.98)' : 'rgba(245,240,232,0.98)';
  const col = isDark ? 'var(--ivory)' : 'var(--black)';

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: bg, backdropFilter: 'blur(20px)', animation: 'fadeIn 0.3s', paddingTop: isMobile ? 80 : 0 }}>
      <button onClick={onClose} style={{ position: 'absolute', top: isMobile ? 20 : 32, right: isMobile ? 20 : 40, background: 'none', border: 'none', color: col, opacity: 0.5, zIndex: 10 }}>
        <X size={20} />
      </button>

      <div style={{ maxWidth: 700, margin: '0 auto', padding: isMobile ? '60px 20px 40px' : '140px 40px 40px' }}>
        <div style={{ borderBottom: `1px solid ${isDark ? 'rgba(245,240,232,0.15)' : 'rgba(10,10,10,0.12)'}`, paddingBottom: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
          <SearchIcon size={18} style={{ color: 'var(--gold)', flexShrink: 0 }} />
          <input ref={inp} value={q} onChange={e => setQ(e.target.value)}
            placeholder="Search pieces..."
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: 'Cormorant Garamond', fontSize: isMobile ? 20 : 32, fontWeight: 300, color: col, letterSpacing: '0.02em' }}
          />
        </div>

        <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 2, maxHeight: '60vh', overflowY: 'auto' }}>
          {(q ? results : products.slice(0, 4)).map(p => (
            <div key={p.id} onClick={() => { onSelect(p); onClose(); }}
              style={{ display: 'flex', gap: isMobile ? 12 : 20, alignItems: 'center', padding: '12px 0', borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'}`, transition: 'padding-left 0.3s' }}
              onMouseEnter={e => e.currentTarget.style.paddingLeft = isMobile ? '0' : '12px'}
              onMouseLeave={e => e.currentTarget.style.paddingLeft = '0'}
              data-cursor="VIEW"
            >
              <img src={p.image} alt="" style={{ width: isMobile ? 40 : 48, height: isMobile ? 54 : 64, objectFit: 'cover', borderRadius: 2, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: 'Cormorant Garamond', fontSize: isMobile ? 16 : 20, fontWeight: 400, color: col, letterSpacing: '0.03em' }}>{p.name}</p>
                <p style={{ fontFamily: 'Outfit', fontSize: 9, color: 'var(--gold)', letterSpacing: '0.2em', marginTop: 2 }}>{p.subtitle}</p>
              </div>
              <p style={{ fontFamily: 'Outfit', fontSize: 11, color: isDark ? 'rgba(245,240,232,0.4)' : 'rgba(10,10,10,0.4)', whiteSpace: 'nowrap' }}>₦{p.price.toLocaleString()}</p>
            </div>
          ))}
          {q && results.length === 0 && (
            <p style={{ fontFamily: 'Cormorant Garamond', fontSize: 20, fontWeight: 300, color: isDark ? 'rgba(245,240,232,0.3)' : 'rgba(10,10,10,0.3)', marginTop: 40, fontStyle: 'italic' }}>
              No pieces found
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const SearchIcon = ({ size, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={style}>
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);

// ─── CART ─────────────────────────────────────────────────────────────────────
const Cart = ({ isOpen, onClose, cart, onRemove, onUpdate, isDark, isMobile }) => {
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const bg = isDark ? 'var(--black)' : 'var(--white)';
  const col = isDark ? 'var(--ivory)' : 'var(--black)';
  const border = isDark ? 'rgba(245,240,232,0.08)' : 'rgba(10,10,10,0.07)';

  return (
    <>
      {/* Backdrop */}
      {isOpen && <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 950, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', animation: 'fadeIn 0.3s' }} />}

      {/* Drawer */}
      <div style={{
        position: 'fixed', right: 0, top: 0, bottom: 0, zIndex: 960,
        width: isMobile ? '100%' : 420, background: bg,
        transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.5s cubic-bezier(0.16,1,0.3,1)',
        display: 'flex', flexDirection: 'column',
        borderLeft: `1px solid ${border}`,
        boxShadow: isOpen ? '-40px 0 80px rgba(0,0,0,0.15)' : 'none',
      }}>
        {/* Header */}
        <div style={{ padding: isMobile ? '20px 20px 16px' : '32px 32px 24px', borderBottom: `1px solid ${border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontFamily: 'Cormorant Garamond', fontSize: isMobile ? 22 : 28, fontWeight: 300, color: col, letterSpacing: '0.05em' }}>Your Selection</h2>
            <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.2em', color: 'var(--gold)', marginTop: 4 }}>
              {cart.length} PIECE{cart.length !== 1 ? 'S' : ''}
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: col, opacity: 0.4, transition: 'opacity 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0.4}
          ><X size={18} /></button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: isMobile ? '16px 20px' : '24px 32px' }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', paddingTop: 80 }}>
              <p className="display" style={{ fontSize: 20, fontWeight: 300, color: col, opacity: 0.3, fontStyle: 'italic' }}>Your cart is empty</p>
              <p style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.2em', color: 'var(--gold)', marginTop: 12 }}>BEGIN YOUR SELECTION</p>
            </div>
          ) : cart.map(item => {
            const key = `${item.id}-${item.color}-${item.size}`;
            return (
              <div key={key} style={{ display: 'flex', gap: isMobile ? 12 : 16, marginBottom: isMobile ? 20 : 28, paddingBottom: isMobile ? 20 : 28, borderBottom: `1px solid ${border}` }}>
                <img src={item.image} alt="" style={{ width: isMobile ? 60 : 72, height: isMobile ? 80 : 96, objectFit: 'cover', borderRadius: 2, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="display" style={{ fontSize: isMobile ? 14 : 16, fontWeight: 400, color: col, letterSpacing: '0.04em' }}>{item.name}</p>
                  <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.15em', color: 'var(--mist)', marginTop: 3 }}>{item.color} · {item.size}</p>
                  <p style={{ fontFamily: 'Outfit', fontSize: 11, color: 'var(--gold)', marginTop: 6 }}>₦{item.price.toLocaleString()}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12, marginTop: 10 }}>
                    <button onClick={() => onUpdate(key, item.quantity - 1)} style={{ background: 'none', border: `1px solid ${border}`, color: col, width: isMobile ? 24 : 28, height: isMobile ? 24 : 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                      <Minus size={isMobile ? 10 : 12} />
                    </button>
                    <span style={{ fontFamily: 'Outfit', fontSize: 12, color: col, width: 16, textAlign: 'center' }}>{item.quantity}</span>
                    <button onClick={() => onUpdate(key, item.quantity + 1)} style={{ background: 'none', border: `1px solid ${border}`, color: col, width: isMobile ? 24 : 28, height: isMobile ? 24 : 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                      <Plus size={isMobile ? 10 : 12} />
                    </button>
                    <button onClick={() => onRemove(key)} style={{ background: 'none', border: 'none', color: '#ef4444', marginLeft: 'auto', opacity: 0.6, transition: 'opacity 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0.6}
                    ><Trash2 size={12} /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div style={{ padding: isMobile ? '16px 20px 24px' : '24px 32px 40px', borderTop: `1px solid ${border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.15em', color: isDark ? 'rgba(245,240,232,0.4)' : 'rgba(10,10,10,0.4)' }}>SUBTOTAL</span>
              <span className="display" style={{ fontSize: isMobile ? 16 : 20, fontWeight: 300, color: 'var(--gold)' }}>₦{total.toLocaleString()}</span>
            </div>
            <p style={{ fontFamily: 'Outfit', fontSize: 8, color: isDark ? 'rgba(245,240,232,0.25)' : 'rgba(10,10,10,0.3)', letterSpacing: '0.1em', marginBottom: 16 }}>Shipping calculated at checkout</p>
            <button style={{
              width: '100%', padding: isMobile ? '14px' : '18px', background: 'var(--gold)', color: 'var(--black)',
              border: 'none', fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.25em', fontWeight: 600,
              transition: 'transform 0.3s, box-shadow 0.3s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(201,169,110,0.4)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              CHECKOUT
            </button>
          </div>
        )}
      </div>
    </>
  );
};

// ─── PRODUCT MODAL ────────────────────────────────────────────────────────────
const ProductModal = ({ product, isOpen, onClose, onAdd, isDark, isMobile }) => {
  const [color, setColor] = useState(null);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => { if (product) { setColor(null); setSize(null); setQty(1); } }, [product]);

  if (!isOpen || !product) return null;

  const bg = isDark ? 'var(--black)' : 'var(--white)';
  const col = isDark ? 'var(--ivory)' : 'var(--black)';
  const border = isDark ? 'rgba(245,240,232,0.1)' : 'rgba(10,10,10,0.08)';

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: isMobile ? 'flex-end' : 'center', justifyContent: 'center', padding: isMobile ? 0 : 24 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', animation: 'fadeIn 0.3s' }} />
      <div className="modal-enter" style={{
        position: 'relative', background: bg, width: '100%', maxWidth: isMobile ? '100%' : 900,
        maxHeight: isMobile ? '90vh' : '90vh', overflowY: 'auto', zIndex: 1,
        display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
        borderTopLeftRadius: isMobile ? 24 : 0,
        borderTopRightRadius: isMobile ? 24 : 0,
      }}>
        {/* Image */}
        <div style={{ position: 'relative', overflow: 'hidden', order: isMobile ? 2 : 1 }}>
          <img src={product.image} alt={product.name} style={{ width: '100%', height: isMobile ? 300 : '100%', objectFit: 'cover', objectPosition: 'center top', minHeight: isMobile ? 300 : 500, display: 'block' }} />
          <div style={{ position: 'absolute', top: 16, left: 16, background: 'var(--gold)', padding: '6px 12px' }}>
            <span style={{ fontFamily: 'Outfit', fontSize: 7, letterSpacing: '0.25em', color: 'var(--black)', fontWeight: 600 }}>{product.category.toUpperCase()}</span>
          </div>
        </div>

        {/* Info */}
        <div style={{ padding: isMobile ? '20px 20px 40px' : '48px 40px', display: 'flex', flexDirection: 'column', gap: isMobile ? 16 : 28, order: isMobile ? 1 : 2 }}>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: col, opacity: 0.4, alignSelf: 'flex-end', padding: 0 }}>
            <X size={18} />
          </button>

          <div>
            <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 8 }}>{product.subtitle}</p>
            <h2 className="display" style={{ fontSize: isMobile ? 24 : 36, fontWeight: 300, color: col, letterSpacing: '0.02em', lineHeight: 1.1 }}>{product.name}</h2>
            <p className="display" style={{ fontSize: isMobile ? 18 : 24, fontWeight: 300, color: 'var(--gold)', marginTop: 12, fontStyle: 'italic' }}>
              ₦{product.price.toLocaleString()}
            </p>
          </div>

          <div style={{ width: 40, height: 1, background: 'var(--gold)', opacity: 0.4 }} />

          {/* Color */}
          <div>
            <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.25em', color: isDark ? 'rgba(245,240,232,0.4)' : 'rgba(10,10,10,0.4)', marginBottom: 10 }}>COLOUR</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {product.colors.map(c => (
                <button key={c} onClick={() => setColor(c)} style={{
                  padding: '8px 12px', fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.15em',
                  background: color === c ? 'var(--gold)' : 'none',
                  color: color === c ? 'var(--black)' : col,
                  border: `1px solid ${color === c ? 'var(--gold)' : border}`,
                  transition: 'all 0.25s', fontWeight: color === c ? 600 : 400,
                }}>{c}</button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div>
            <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.25em', color: isDark ? 'rgba(245,240,232,0.4)' : 'rgba(10,10,10,0.4)', marginBottom: 10 }}>SIZE</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {product.sizes.map(s => (
                <button key={s} onClick={() => setSize(s)} style={{
                  width: 44, height: 44, fontFamily: 'Outfit', fontSize: 10, letterSpacing: '0.1em',
                  background: size === s ? 'var(--gold)' : 'none',
                  color: size === s ? 'var(--black)' : col,
                  border: `1px solid ${size === s ? 'var(--gold)' : border}`,
                  transition: 'all 0.25s', fontWeight: size === s ? 600 : 400,
                }}>{s}</button>
              ))}
            </div>
          </div>

          {/* Qty */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 32, height: 32, border: `1px solid ${border}`, background: 'none', color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
              <Minus size={12} />
            </button>
            <span style={{ fontFamily: 'Outfit', fontSize: 14, color: col, width: 20, textAlign: 'center' }}>{qty}</span>
            <button onClick={() => setQty(qty + 1)} style={{ width: 32, height: 32, border: `1px solid ${border}`, background: 'none', color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
              <Plus size={12} />
            </button>
          </div>

          <button
            onClick={() => { if (color && size) { onAdd(product, color, size, qty); onClose(); } }}
            disabled={!color || !size}
            style={{
              padding: '16px', background: color && size ? 'var(--gold)' : 'none',
              color: color && size ? 'var(--black)' : col,
              border: `1px solid ${color && size ? 'var(--gold)' : border}`,
              fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.25em', fontWeight: 600,
              opacity: color && size ? 1 : 0.35,
              transition: 'all 0.3s',
              marginTop: isMobile ? 'auto' : undefined,
            }}
          >
            {color && size ? 'ADD TO SELECTION' : 'SELECT COLOUR & SIZE'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
const HomePage = ({ setPage, onSelect, isDark, isMobile }) => {
  const col = isDark ? 'var(--ivory)' : 'var(--black)';
  const subtle = isDark ? 'rgba(245,240,232,0.45)' : 'rgba(10,10,10,0.4)';
  const padding = isMobile ? '60px 20px 60px' : '100px 80px';

  return (
    <div>
      <Hero setPage={setPage} isDark={isDark} isMobile={isMobile} />
      <Ticker isDark={isDark} />

      {/* Featured Products */}
      <section style={{ padding, maxWidth: 1400, margin: '0 auto' }}>
        <Reveal>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'flex-end', marginBottom: isMobile ? 40 : 60, flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 12 : 0 }}>
            <div>
              <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.35em', color: 'var(--gold)', marginBottom: 10 }}>OUR FINEST</p>
              <h2 className="display" style={{ fontSize: isMobile ? 'clamp(28px, 5vw, 40px)' : 'clamp(40px, 5vw, 64px)', fontWeight: 300, color: col, letterSpacing: '-0.01em', lineHeight: 1 }}>
                Signature Pieces
              </h2>
            </div>
            {!isMobile && (
              <button onClick={() => setPage('collection')} className="line-draw" style={{
                background: 'none', border: 'none', color: 'var(--gold)',
                fontFamily: 'Outfit', fontSize: 10, letterSpacing: '0.2em',
                display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 2,
              }}>
                VIEW ALL <ArrowUpRight size={14} />
              </button>
            )}
          </div>
        </Reveal>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? '24px 0' : '40px 32px' }}>
          {(isMobile ? products.slice(0, 3) : products).map((p, i) => <ProductCard key={p.id} product={p} onSelect={onSelect} isDark={isDark} isMobile={isMobile} delay={i * 80} />)}
        </div>
      </section>

      {/* Full-width campaign teaser */}
      <section style={{ position: 'relative', height: isMobile ? 400 : 600, overflow: 'hidden', margin: '0 0 0 0' }}>
        <img src="https://files.catbox.moe/cg1ba3.jpeg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.2) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: isMobile ? '0 20px' : '0 120px' }}>
          <Reveal>
            <div>
              <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.35em', color: 'var(--gold)', marginBottom: 12 }}>CAMPAIGN 2025</p>
              <h2 className="display" style={{ fontSize: isMobile ? 'clamp(28px, 6vw, 56px)' : 'clamp(48px, 7vw, 96px)', fontWeight: 300, color: 'var(--ivory)', lineHeight: 0.9, letterSpacing: '-0.01em', marginBottom: 20 }}>
                Lagos<br /><em>After Dark</em>
              </h2>
              <button onClick={() => setPage('campaign')} style={{
                background: 'none', border: '1px solid rgba(245,240,232,0.4)', color: 'var(--ivory)',
                padding: isMobile ? '12px 20px' : '14px 32px', fontFamily: 'Outfit', fontSize: isMobile ? 9 : 10, letterSpacing: '0.2em',
                display: 'flex', alignItems: 'center', gap: 8, transition: 'border-color 0.3s, color 0.3s',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.color = 'var(--gold)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(245,240,232,0.4)'; e.currentTarget.style.color = 'var(--ivory)'; }}
              >
                EXPLORE {!isMobile && 'CAMPAIGN'} <ArrowUpRight size={isMobile ? 12 : 14} />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* About strip */}
      <section style={{ padding, maxWidth: 1400, margin: '0 auto', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 40 : 80, alignItems: 'center' }}>
        <Reveal>
          <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.35em', color: 'var(--gold)', marginBottom: 16 }}>OUR PHILOSOPHY</p>
          <h2 className="display" style={{ fontSize: isMobile ? 'clamp(24px, 4vw, 40px)' : 'clamp(36px, 4vw, 56px)', fontWeight: 300, color: col, lineHeight: 1.15, letterSpacing: '-0.01em' }}>
            Redefining African luxury through craft, culture & design.
          </h2>
        </Reveal>
        <Reveal delay={150}>
          <p style={{ fontFamily: 'Outfit', fontWeight: 300, fontSize: isMobile ? 13 : 15, color: subtle, lineHeight: 1.9, marginBottom: 24 }}>
            ATELIER LAGOS represents the evolution of Nigerian fashion — where heritage meets innovation, where tradition embraces modernity. Every piece is a statement, every detail a commitment to excellence.
          </p>
          <button onClick={() => setPage('about')} className="line-draw" style={{
            background: 'none', border: 'none', color: col,
            fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.2em', paddingBottom: 4,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            OUR STORY <ChevronRight size={14} />
          </button>
        </Reveal>
      </section>
    </div>
  );
};

// ─── COLLECTION PAGE ──────────────────────────────────────────────────────────
const CollectionPage = ({ onSelect, isDark, isMobile }) => {
  const col = isDark ? 'var(--ivory)' : 'var(--black)';
  const padding = isMobile ? '60px 20px' : '60px 80px';

  return (
    <div style={{ paddingTop: isMobile ? 80 : 120 }}>
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: padding + ' 80px' }}>
        <Reveal>
          <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.35em', color: 'var(--gold)', marginBottom: 12 }}>ALL PIECES</p>
          <h1 className="display" style={{ fontSize: isMobile ? 'clamp(32px, 8vw, 64px)' : 'clamp(56px, 8vw, 120px)', fontWeight: 300, color: col, lineHeight: 0.9, letterSpacing: '-0.02em' }}>
            Collections
          </h1>
        </Reveal>
        <div style={{ height: 1, background: isDark ? 'rgba(245,240,232,0.08)' : 'rgba(10,10,10,0.07)', margin: isMobile ? '40px 0' : '60px 0' }} />
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? '24px 0' : '60px 32px' }}>
          {products.map((p, i) => <ProductCard key={p.id} product={p} onSelect={onSelect} isDark={isDark} isMobile={isMobile} delay={i * 60} />)}
        </div>
      </div>
    </div>
  );
};

// ─── CAMPAIGN PAGE ────────────────────────────────────────────────────────────
const CampaignPage = ({ isDark, isMobile }) => {
  const col = isDark ? 'var(--ivory)' : 'var(--black)';
  const padding = isMobile ? '60px 20px' : '60px 80px';

  return (
    <div style={{ paddingTop: isMobile ? 80 : 120 }}>
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: padding + ' 80px' }}>
        <Reveal>
          <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.35em', color: 'var(--gold)', marginBottom: 12 }}>EDITORIAL</p>
          <h1 className="display" style={{ fontSize: isMobile ? 'clamp(32px, 8vw, 64px)' : 'clamp(56px, 8vw, 120px)', fontWeight: 300, color: col, lineHeight: 0.9, letterSpacing: '-0.02em' }}>
            Campaigns
          </h1>
        </Reveal>
      </div>
      {campaigns.map((c, i) => (
        <Reveal key={c.id} delay={i * 100}>
          <div style={{ position: 'relative', height: isMobile ? '60vh' : '85vh', overflow: 'hidden', margin: isMobile ? '24px 0' : '40px 0' }}>
            <img src={c.image} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', inset: 0, background: i % 2 === 0 ? 'linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 60%)' : 'linear-gradient(to left, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 60%)' }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', padding: isMobile ? '0 20px 40px' : '0 80px 80px', justifyContent: i % 2 === 0 ? 'flex-start' : 'flex-end' }}>
              <div style={{ textAlign: i % 2 === 0 ? 'left' : 'right', maxWidth: isMobile ? '100%' : 400 }}>
                <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.35em', color: 'var(--gold)', marginBottom: 12 }}>{c.year}</p>
                <h2 className="display" style={{ fontSize: isMobile ? 'clamp(24px, 6vw, 48px)' : 'clamp(40px, 6vw, 80px)', fontWeight: 300, color: 'var(--ivory)', letterSpacing: '-0.01em', lineHeight: 0.95, marginBottom: 16 }}>{c.name}</h2>
                <p style={{ fontFamily: 'Outfit', fontWeight: 300, color: 'rgba(245,240,232,0.65)', fontSize: isMobile ? 12 : 14, lineHeight: 1.7 }}>{c.desc}</p>
              </div>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
};

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────
const AboutPage = ({ isDark, isMobile }) => {
  const col = isDark ? 'var(--ivory)' : 'var(--black)';
  const subtle = isDark ? 'rgba(245,240,232,0.55)' : 'rgba(10,10,10,0.5)';
  const padding = isMobile ? '60px 20px' : '80px 80px';

  return (
    <div style={{ paddingTop: isMobile ? 80 : 120 }}>
      {/* Hero */}
      <div style={{ position: 'relative', height: isMobile ? 300 : 500, overflow: 'hidden' }}>
        <img src="https://files.catbox.moe/htnrvf.jpeg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 20px' }}>
          <div>
            <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.35em', color: 'var(--gold)', marginBottom: 16 }}>EST. 2019</p>
            <h1 className="display" style={{ fontSize: isMobile ? 'clamp(32px, 8vw, 64px)' : 'clamp(56px, 8vw, 100px)', fontWeight: 300, color: 'var(--ivory)', letterSpacing: '-0.01em', lineHeight: 0.9 }}>
              Our Story
            </h1>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding }}>
        <Reveal>
          <p className="display" style={{ fontSize: isMobile ? 'clamp(18px, 3vw, 24px)' : 'clamp(22px, 3vw, 32px)', fontWeight: 300, color: col, lineHeight: 1.5, fontStyle: 'italic', marginBottom: isMobile ? 32 : 48 }}>
            "Heritage and innovation are not opposing forces — they are partners in creating something extraordinary."
          </p>
        </Reveal>

        {[
          { title: 'The Foundation', body: 'Founded in 2019, ATELIER LAGOS emerged from a vision to elevate African fashion onto the global luxury stage. From a small studio in Victoria Island, we have grown into a house that dresses the modern African with pieces of power and cultural pride.' },
          { title: 'The Craft', body: 'Every piece we create is the result of hundreds of hours of skilled craftsmanship. Our master tailors bring each design to life with meticulous precision and care.' },
          { title: 'The Vision', body: 'We see a future where African fashion stands at the apex of global luxury. Where Lagos sits alongside Paris and Milan as a pillar of international style.' },
        ].map(({ title, body }, i) => (
          <Reveal key={title} delay={i * 100}>
            <div style={{ marginBottom: isMobile ? 40 : 56, paddingLeft: isMobile ? 20 : 32, borderLeft: '1px solid rgba(201,169,110,0.3)' }}>
              <h2 className="display" style={{ fontSize: isMobile ? 20 : 28, fontWeight: 400, color: col, marginBottom: 12 }}>{title}</h2>
              <p style={{ fontFamily: 'Outfit', fontWeight: 300, fontSize: isMobile ? 13 : 15, color: subtle, lineHeight: 1.9 }}>{body}</p>
            </div>
          </Reveal>
        ))}

        <Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? 24 : 40, marginTop: isMobile ? 40 : 60, paddingTop: isMobile ? 40 : 60, borderTop: `1px solid ${isDark ? 'rgba(245,240,232,0.08)' : 'rgba(10,10,10,0.07)'}` }}>
            {[['Craftsmanship', 'Meticulous attention to every detail, every stitch, every finish.'],
              ['Heritage', 'Celebrating African culture while embracing global excellence.'],
              ['Innovation', 'Pushing creative boundaries while respecting authenticity.'],
            ].map(([t, d]) => (
              <div key={t}>
                <div style={{ width: 20, height: 1, background: 'var(--gold)', marginBottom: 12 }} />
                <h3 className="display" style={{ fontSize: isMobile ? 16 : 20, fontWeight: 400, color: col, marginBottom: 10 }}>{t}</h3>
                <p style={{ fontFamily: 'Outfit', fontWeight: 300, fontSize: isMobile ? 12 : 13, color: subtle, lineHeight: 1.8 }}>{d}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
};

// ─── CONTACT PAGE ─────────────────────────────────────────────────────────────
const ContactPage = ({ isDark, isMobile }) => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const col = isDark ? 'var(--ivory)' : 'var(--black)';
  const border = isDark ? 'rgba(245,240,232,0.15)' : 'rgba(10,10,10,0.12)';
  const padding = isMobile ? '60px 20px' : '80px 80px';

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => { setSent(false); setForm({ name: '', email: '', message: '' }); }, 3000);
  };

  return (
    <div style={{ paddingTop: isMobile ? 80 : 120, minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding }}>
        <Reveal>
          <p style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.35em', color: 'var(--gold)', marginBottom: 12 }}>REACH OUT</p>
          <h1 className="display" style={{ fontSize: isMobile ? 'clamp(32px, 7vw, 64px)' : 'clamp(48px, 7vw, 96px)', fontWeight: 300, color: col, lineHeight: 0.9, letterSpacing: '-0.02em', marginBottom: isMobile ? 50 : 80 }}>
            Get In Touch
          </h1>
        </Reveal>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 40 : 100 }}>
          <Reveal>
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {[{ name: 'name', label: 'FULL NAME', type: 'text' }, { name: 'email', label: 'EMAIL ADDRESS', type: 'email' }].map(({ name, label, type }) => (
                <div key={name}>
                  <label style={{ fontFamily: 'Outfit', fontSize: 7, letterSpacing: '0.3em', color: 'var(--gold)', display: 'block', marginBottom: 8 }}>{label}</label>
                  <input type={type} value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} required
                    style={{ width: '100%', background: 'none', border: 'none', borderBottom: `1px solid ${border}`, color: col, fontFamily: 'Outfit', fontSize: 13, padding: '8px 0', outline: 'none', transition: 'border-color 0.3s' }}
                    onFocus={e => e.currentTarget.style.borderColor = 'var(--gold)'}
                    onBlur={e => e.currentTarget.style.borderColor = border}
                  />
                </div>
              ))}
              <div>
                <label style={{ fontFamily: 'Outfit', fontSize: 7, letterSpacing: '0.3em', color: 'var(--gold)', display: 'block', marginBottom: 8 }}>MESSAGE</label>
                <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required rows={isMobile ? 4 : 5}
                  style={{ width: '100%', background: 'none', border: 'none', borderBottom: `1px solid ${border}`, color: col, fontFamily: 'Outfit', fontSize: 13, padding: '8px 0', outline: 'none', resize: 'none', transition: 'border-color 0.3s' }}
                  onFocus={e => e.currentTarget.style.borderColor = 'var(--gold)'}
                  onBlur={e => e.currentTarget.style.borderColor = border}
                />
              </div>
              <button type="submit" style={{
                padding: '14px 24px', background: sent ? 'none' : 'var(--gold)',
                color: sent ? 'var(--gold)' : 'var(--black)', border: `1px solid var(--gold)`,
                fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.25em', fontWeight: 600,
                alignSelf: 'flex-start', transition: 'all 0.4s',
              }}>
                {sent ? '✓ MESSAGE RECEIVED' : 'SEND MESSAGE'}
              </button>
            </form>
          </Reveal>

          <Reveal delay={100}>
            <div style={{ paddingTop: isMobile ? 0 : 8 }}>
              {[
                { label: 'ATELIER', value: 'Victoria Island,\nLagos, Nigeria' },
                { label: 'ENQUIRIES', value: 'contact@atelierlagos.com' },
                { label: 'BESPOKE & ORDERS', value: 'bespoke@atelierlagos.com' },
                { label: 'TELEPHONE', value: '+234 701 234 5678' },
              ].map(({ label, value }) => (
                <div key={label} style={{ marginBottom: 32 }}>
                  <p style={{ fontFamily: 'Outfit', fontSize: 7, letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 8 }}>{label}</p>
                  <p className="display" style={{ fontSize: isMobile ? 14 : 18, fontWeight: 300, color: col, lineHeight: 1.5, whiteSpace: 'pre-line' }}>{value}</p>
                </div>
              ))}
              <div style={{ marginTop: 40, paddingTop: 32, borderTop: `1px solid ${isDark ? 'rgba(245,240,232,0.08)' : 'rgba(10,10,10,0.07)'}` }}>
                <p style={{ fontFamily: 'Outfit', fontSize: 7, letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 12 }}>FOLLOW</p>
                {['@atelierlagos', '@atelier.lagos'].map((h, i) => (
                  <p key={h} className="display line-draw" style={{ fontSize: isMobile ? 14 : 18, fontWeight: 300, color: col, marginBottom: 6, paddingBottom: 2, display: 'inline-block', marginRight: 16 }}>
                    {['Instagram', 'TikTok'][i]} {h}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
};

// ─── FOOTER ───────────────────────────────────────────────────────────────────
const Footer = ({ setPage, isDark, isMobile }) => {
  const bg = isDark ? '#050505' : '#0A0A0A';
  const padding = isMobile ? '40px 20px 32px' : '80px 80px 48px';

  return (
    <footer style={{ background: bg, padding }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ display: isMobile ? 'flex' : 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: isMobile ? 40 : 60, marginBottom: isMobile ? 40 : 60, borderBottom: '1px solid rgba(245,240,232,0.06)', gap: isMobile ? 32 : 0 }}>
          <div>
            <div className="display" style={{ fontSize: isMobile ? 20 : 32, letterSpacing: '0.2em', lineHeight: 1, fontWeight: 300, color: 'var(--ivory)', marginBottom: 8 }}>
              ATELIER<br />
              <span style={{ fontSize: isMobile ? 10 : 13, letterSpacing: '0.5em', color: 'var(--gold)' }}>LAGOS</span>
            </div>
            <p style={{ fontFamily: 'Outfit', fontWeight: 300, color: 'rgba(245,240,232,0.35)', fontSize: isMobile ? 11 : 13, marginTop: 12, maxWidth: 280, lineHeight: 1.7 }}>
              Modern African luxury, handcrafted since 2019.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(3, 1fr)', gap: isMobile ? '24px' : '0 80px', width: isMobile ? '100%' : 'auto' }}>
            {[
              { head: 'SHOP', links: ['New Arrivals', 'Collections', 'Campaigns', 'Bespoke'] },
              { head: 'HOUSE', links: ['About', 'Atelier', 'Stockists', 'Press'] },
              { head: 'SUPPORT', links: ['Contact', 'Sizing', 'Returns', 'Shipping'] },
            ].map(({ head, links }) => (
              <div key={head}>
                <p style={{ fontFamily: 'Outfit', fontSize: 7, letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 16 }}>{head}</p>
                {links.map(l => (
                  <p key={l} style={{ fontFamily: 'Outfit', fontWeight: 300, color: 'rgba(245,240,232,0.4)', fontSize: isMobile ? 11 : 13, marginBottom: 10, transition: 'color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--ivory)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(245,240,232,0.4)'}
                  >{l}</p>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: isMobile ? 'flex' : 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: 'center', gap: isMobile ? 12 : 0, textAlign: isMobile ? 'center' : 'left' }}>
          <p style={{ fontFamily: 'Outfit', fontWeight: 300, color: 'rgba(245,240,232,0.2)', fontSize: 10, letterSpacing: '0.1em' }}>
            © 2025 ATELIER LAGOS. All rights reserved.
          </p>
          <p style={{ fontFamily: 'Outfit', fontWeight: 300, color: 'rgba(245,240,232,0.2)', fontSize: 10, letterSpacing: '0.1em' }}>
            Redefining African Luxury
          </p>
        </div>
      </div>
    </footer>
  );
};

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState('home');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productOpen, setProductOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const isMobile = useIsMobile();

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [page]);

  const handleSelect = (p) => { setSelectedProduct(p); setProductOpen(true); };

  const handleAdd = (product, color, size, qty) => {
    const key = `${product.id}-${color}-${size}`;
    setCart(prev => {
      const ex = prev.find(i => `${i.id}-${i.color}-${i.size}` === key);
      if (ex) return prev.map(i => `${i.id}-${i.color}-${i.size}` === key ? { ...i, quantity: i.quantity + qty } : i);
      return [...prev, { ...product, color, size, quantity: qty }];
    });
    setCartOpen(true);
  };

  const handleRemove = (key) => setCart(prev => prev.filter(i => `${i.id}-${i.color}-${i.size}` !== key));

  const handleUpdate = (key, qty) => {
    if (qty <= 0) handleRemove(key);
    else setCart(prev => prev.map(i => `${i.id}-${i.color}-${i.size}` === key ? { ...i, quantity: qty } : i));
  };

  const bg = isDark ? 'var(--black)' : 'var(--ivory)';
  const col = isDark ? 'var(--ivory)' : 'var(--black)';

  return (
    <div style={{ background: bg, color: col, minHeight: '100vh', transition: 'background 0.5s, color 0.5s' }}>
      <FontLoader />
      <Cursor isDark={isDark} isMobile={isMobile} />
      <Header page={page} setPage={setPage} cartOpen={cartOpen} setCartOpen={setCartOpen} searchOpen={searchOpen} setSearchOpen={setSearchOpen} cart={cart} isDark={isDark} setIsDark={setIsDark} isMobile={isMobile} />
      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} onSelect={handleSelect} isDark={isDark} isMobile={isMobile} />
      <Cart isOpen={cartOpen} onClose={() => setCartOpen(false)} cart={cart} onRemove={handleRemove} onUpdate={handleUpdate} isDark={isDark} isMobile={isMobile} />
      <ProductModal product={selectedProduct} isOpen={productOpen} onClose={() => setProductOpen(false)} onAdd={handleAdd} isDark={isDark} isMobile={isMobile} />

      <main>
        {page === 'home' && <HomePage setPage={setPage} onSelect={handleSelect} isDark={isDark} isMobile={isMobile} />}
        {page === 'collection' && <CollectionPage onSelect={handleSelect} isDark={isDark} isMobile={isMobile} />}
        {page === 'campaign' && <CampaignPage isDark={isDark} isMobile={isMobile} />}
        {page === 'about' && <AboutPage isDark={isDark} isMobile={isMobile} />}
        {page === 'contact' && <ContactPage isDark={isDark} isMobile={isMobile} />}
      </main>

      <Footer setPage={setPage} isDark={isDark} isMobile={isMobile} />
    </div>
  );
}