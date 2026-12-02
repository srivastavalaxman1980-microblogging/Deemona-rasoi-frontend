import { useEffect, useRef, useState } from "react";
import { LANGUAGES, useLang } from "../lib/i18n.jsx";

const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
const Svg = ({ children, ...r }) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden {...r}>{children}</svg>
);

export const Icons = {
  planner: <Svg><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></Svg>,
  cook: <Svg><path d="M6 14a4 4 0 01-1-7.7 5 5 0 019.5-1A4.5 4.5 0 0118 14" /><path d="M6 14h12v5a1 1 0 01-1 1H7a1 1 0 01-1-1z" /></Svg>,
  family: <Svg><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.5c2.6 0 4.5 1.8 4.5 4.5" /></Svg>,
  shopping: <Svg><path d="M3 4h2.5l2 11h10l2-8H7" /><circle cx="9.5" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></Svg>,
  pantry: <Svg><path d="M4 8h16v12H4z" /><path d="M3 4h18v4H3z" /><path d="M10 12h4" /></Svg>,
  explore: <Svg><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></Svg>,
  search: <Svg><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Svg>,
  globe: <Svg><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" /></Svg>,
  chev: <Svg><path d="M6 9l6 6 6-6" /></Svg>,
  logout: <Svg><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" /></Svg>,
  hat: <Svg><path d="M7 15a4 4 0 01-.6-7.9 5 5 0 019.2-1A4.2 4.2 0 0117 15" /><path d="M7 15v4h10v-4M7 17h10" /></Svg>,
  cal: <Svg><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" /><path d="M9 15l2 2 4-4" /></Svg>,
  cart: <Svg><path d="M3 4h2.5l2 11h10l2-8H7" /><circle cx="9.5" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></Svg>,
  heartfam: <Svg><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.5c2.6 0 4.5 1.8 4.5 4.5" /></Svg>,
};

const NAV = [
  ["planner", "nav.planner", "planner"],
  ["cook", "nav.cook", "cook"],
  ["family", "nav.family", "family"],
  ["shopping", "nav.shopping", "shopping"],
  ["pantry", "nav.pantry", "pantry"],
  ["explore", "nav.explore", "explore"],
];

function Logo() {
  return (
    <svg viewBox="0 0 40 40" width="38" height="38" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 24a6 6 0 01-1.5-11.6 8 8 0 0115 -1A6.3 6.3 0 0128 24" />
      <path d="M12 24v6h16v-6" />
      <path d="M14 34c3 2 9 2 12 0" stroke="#ff9d2e" />
    </svg>
  );
}

export function Sidebar({ tab, setTab, enabled }) {
  const { t } = useLang();
  return (
    <aside className="sb">
      <div className="sb-brand">
        <Logo />
        <div>
          <div className="sb-name">Deemona<br /><b>Rasoi</b></div>
        </div>
      </div>
      <div className="sb-tag">{t("app.tagline")}</div>
      <nav className="sb-nav">
        {NAV.map(([id, key, icon]) => (
          <button key={id} className={tab === id ? "on" : ""} disabled={id !== "planner" && !enabled}
            onClick={() => setTab(id)}>
            {Icons[icon]}
            <span>{t(key)}</span>
          </button>
        ))}
      </nav>
      <div className="sb-art" aria-hidden>
        <img src="/auth/hero-food.jpg" alt="" />
      </div>
    </aside>
  );
}

export function TopBar({ user, onLogout, query, setQuery }) {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const name = user?.name || user?.email || "You";
  const first = name.split(" ")[0];
  return (
    <div className="tb">
      <label className="tb-search">
        {Icons.search}
        <input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search dishes in this menu…" aria-label="Search dishes" />
      </label>
      <label className="tb-pill" title={t("lang.label")}>
        {Icons.globe}
        <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={t("lang.label")}>
          {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
        </select>
        {Icons.chev}
      </label>
      <div className="tb-user" ref={ref}>
        <button className="tb-pill tb-ub" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>
          <span className="tb-av">{name.trim()[0]?.toUpperCase()}</span>
          <span className="tb-un">{first}</span>
          {Icons.chev}
        </button>
        {open && (
          <div className="tb-menu" role="menu">
            <div className="tb-mi">{user?.email}</div>
            <button role="menuitem" onClick={onLogout}>{Icons.logout}<span>{t("auth.logout")}</span></button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Hero({ setTab }) {
  const tiles = [
    ["Smart Recipes", "hat", "explore"],
    ["Meal Planner", "cal", "planner"],
    ["Grocery Shopping", "cart", "shopping"],
    ["Family Favorites", "heartfam", "family"],
  ];
  return (
    <section className="hero">
      <div className="hero-copy">
        <h2>Plan, Cook &amp; Shop<br />for <em>Your Family</em> <span className="hero-heart">♡</span></h2>
        <p>Your all-in-one kitchen companion — in your language, with recipes, meal plans, and smart shopping.</p>
        <div className="hero-tiles">
          {tiles.map(([l, i, to]) => (
            <button key={l} onClick={() => setTab(to)}>{Icons[i]}<span>{l}</span></button>
          ))}
        </div>
      </div>
      <img className="hero-img" src="/auth/hero-food.jpg" alt="" />
    </section>
  );
}
