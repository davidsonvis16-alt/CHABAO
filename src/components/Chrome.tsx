import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../store/cart';
import { BUSINESS, ksh, openStatus, teaById } from '../data/menu';
import { Img, Logo, PayMark } from './Img';
import { Icon } from './Drawings';

const NAV = [
  { to: '/menu', label: 'Order', cn: '点' },
  { to: '/tea', label: 'Tea Shop', cn: '茶' },
  { to: '/reserve', label: 'Reserve', cn: '席' },
  { to: '/visit', label: 'Visit', cn: '来' },
];

const TABS = [
  { to: '/', label: 'Home', icon: Icon.home, end: true },
  { to: '/menu', label: 'Menu', icon: Icon.bowl },
  { to: '/tea', label: 'Tea', icon: Icon.cup },
  { to: '/reserve', label: 'Book', icon: Icon.calendar },
];

/** Root screens get the tab bar; anything deeper gets a back button instead. */
const ROOTS = ['/', '/menu', '/tea', '/reserve', '/visit'];
const TITLES: Record<string, string> = { '/menu': 'Menu', '/tea': 'Tea Shop', '/reserve': 'Book a table', '/visit': 'Find us', '/checkout': 'Checkout' };

export function useMobile(bp = 900) {
  const q = `(max-width: ${bp}px)`;
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

export function Header() {
  const { count, setOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();
  const isRoot = ROOTS.includes(loc.pathname);
  const title = TITLES[loc.pathname] ?? (loc.pathname.startsWith('/order') ? 'Your order' : '');
  const status = openStatus();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${isRoot ? '' : 'is-sub'}`}>
      <div className="wrap header-row">
        {!isRoot && (
          <button className="app-back" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))} aria-label="Back"><Icon.back /></button>
        )}
        <Link to="/" className="brand" aria-label="Cha Bao home"><Logo small /></Link>
        {title && <span className="app-title">{title}</span>}
        <nav className="nav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className="nav-link">
              <span className="nav-cn">{n.cn}</span>{n.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <Link to="/visit" className={`app-status ${status.open ? 'on' : ''}`} aria-label={status.text}><i />{status.open ? 'Open' : 'Closed'}</Link>
          <button className="bag-btn" onClick={() => setOpen(true)} aria-label={`Open your order, ${count} items`}>
            <Icon.bag />
            <AnimatePresence>
              {count > 0 && (
                <motion.span key={count} className="bag-count" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}>{count}</motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </header>
  );
}

/** Phone-style bottom navigation, shown on small screens for the root screens. */
export function TabBar() {
  const { count, setOpen } = useCart();
  const loc = useLocation();
  if (!ROOTS.includes(loc.pathname)) return null;
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className="tab">
          {({ isActive }) => (
            <>
              {isActive && <motion.span layoutId="tab-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <t.icon />
              <span>{t.label}</span>
            </>
          )}
        </NavLink>
      ))}
      <button className="tab" onClick={() => setOpen(true)}>
        <span className="tab-bag"><Icon.bag />{count > 0 && <b>{count}</b>}</span>
        <span>Bag</span>
      </button>
    </nav>
  );
}

/** Designer credit in the footer. Set to the portfolio address to make it a link. */
const PORTFOLIO_URL = 'https://tessy.co.ke';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-giant" aria-hidden>CHΛ BΛO</div>
      <div className="wrap footer-grid">
        <div>
          <Logo />
          <p className="muted">Modern Asian food, tea and the joy of sharing a table.</p>
          <div className="socials">
            <a href={BUSINESS.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><img src="/images/brand/instagram.svg" alt="" /></a>
            <a href={`https://wa.me/${BUSINESS.whatsapp}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><img src="/images/brand/whatsapp.svg" alt="" /></a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer" aria-label="TikTok"><img src="/images/brand/tiktok.svg" alt="" /></a>
          </div>
        </div>
        <div>
          <h4>Visit</h4>
          <p>{BUSINESS.address}</p>
          <p><a href={`tel:${BUSINESS.phone.replace(/\s/g, '')}`}>{BUSINESS.phone}</a></p>
          <p><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></p>
        </div>
        <div>
          <h4>Hours</h4>
          <ul className="hours">
            {BUSINESS.hours.map((h) => (<li key={h.label}><span>{h.label}</span><span>{h.open} – {h.close}</span></li>))}
          </ul>
          <p className="status-pill"><i className={openStatus().open ? 'on' : ''} />{openStatus().text}</p>
        </div>
        <div>
          <h4>We accept</h4>
          <div className="pay-row">
            <PayMark name="mpesa" label="M-PESA" />
            <PayMark name="visa" label="Visa" />
            <PayMark name="mastercard" label="Mastercard" />
            <PayMark name="paypal" label="PayPal" />
          </div>
          <Link to="/menu" className="btn btn-fill btn-sm" style={{ marginTop: '1.4rem' }}>Order now <Icon.arrow /></Link>
        </div>
      </div>
      <div className="wrap footer-base">
        <span>© {new Date().getFullYear()} Cha Bao · Nairobi · Open since {BUSINESS.opened}</span>
        {PORTFOLIO_URL ? <a className="footer-credit" href={PORTFOLIO_URL} target="_blank" rel="noreferrer">Created by Tessy</a> : <span>Created by Tessy</span>}
      </div>
    </footer>
  );
}

export function CartDrawer() {
  const { lines, open, setOpen, setQty, subtotal, add, count } = useCart();
  const nav = useNavigate();
  const mobile = useMobile();
  const off = mobile ? { y: '100%' } : { x: '100%' };
  useEffect(() => { document.body.classList.toggle('lock', open); }, [open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [setOpen]);

  const hasTea = lines.some((l) => l.kind === 'tea' || l.refId.startsWith('cup-'));
  const suggestTea = teaById('jasmine')!;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="drawer" role="dialog" aria-label="Your order" initial={off} animate={{ x: 0, y: 0 }} exit={off} transition={{ type: 'spring', damping: 30, stiffness: 260 }}>
            <span className="sheet-grab" aria-hidden />
            <div className="drawer-head">
              <div>
                <h3>{count ? `${count} ${count === 1 ? 'plate' : 'plates'}` : 'Nothing yet'}</h3>
              </div>
              <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close"><Icon.close /></button>
            </div>

            {lines.length === 0 ? (
              <div className="drawer-empty">
                <div className="empty-plate"><span>空</span></div>
                <p>Your bag is empty</p>
                <button className="btn btn-fill" onClick={() => { setOpen(false); nav('/menu'); }}>Browse menu <Icon.arrow /></button>
              </div>
            ) : (
              <>
                <ul className="drawer-lines">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li key={l.key} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30, height: 0 }}>
                        <Img src={l.image} alt={l.name} className="line-plate" />
                        <div className="line-body">
                          <strong>{l.name}</strong>
                          {l.meta && <span className="line-meta">{l.meta}</span>}
                          <div className="line-foot">
                            <div className="qty">
                              <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Less"><Icon.minus /></button>
                              <span>{l.qty}</span>
                              <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="More"><Icon.plus /></button>
                            </div>
                            <span className="line-price">{ksh(l.unit * l.qty)}</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                {!hasTea && (
                  <div className="upsell">
                    <Img src={suggestTea.image} alt={suggestTea.name} className="upsell-img" />
                    <div>
                      <p>Add {suggestTea.name} tea?</p>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => add({ key: `cup-${suggestTea.id}`, kind: 'dish', refId: `cup-${suggestTea.id}`, name: `Pot of ${suggestTea.name}`, image: suggestTea.image, unit: suggestTea.cupPrice, meta: 'Serves 2' })}>
                      + {ksh(suggestTea.cupPrice)}
                    </button>
                  </div>
                )}
                <div className="drawer-foot">
                  <div className="sum-row"><span>Subtotal</span><strong>{ksh(subtotal)}</strong></div>
                  <button className="btn btn-fill btn-block" onClick={() => { setOpen(false); nav('/checkout'); }}>Checkout <Icon.arrow /></button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function Toast() {
  const { toast, setOpen } = useCart();
  return (
    <AnimatePresence>
      {toast && (
        <motion.button className="toast" onClick={() => setOpen(true)} initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}>
          <span className="toast-dot" />{toast}<span className="toast-cta">View</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/** Compact app-style screen header: a short photo banner with the screen title. */
export function PageHero({ title, image, children }: { eyebrow?: string; title: React.ReactNode; image: string; children?: React.ReactNode; cn?: string }) {
  return (
    <section className="page-hero">
      <Img src={image} alt="" className="page-hero-img" eager />
      <div className="page-hero-shade" />
      <div className="wrap page-hero-inner">
        <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>{title}</motion.h1>
        {children}
      </div>
    </section>
  );
}

export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}
