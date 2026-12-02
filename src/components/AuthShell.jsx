import { LANGUAGES, useLang } from "../lib/i18n.jsx";
import { LegalLinks } from "./LegalPage.jsx";

const Icon = {
  hat: (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9.5 21.5h13V26a1 1 0 01-1 1h-11a1 1 0 01-1-1v-4.5z" />
      <path d="M9.5 21.5C5.6 21 3.5 18.2 3.5 15.2c0-3 2.4-5.3 5.4-5.3.5 0 1 .1 1.5.2C11 7.6 13.2 6 16 6s5 1.6 5.6 4.1c.5-.1 1-.2 1.5-.2 3 0 5.4 2.300 5.400 5.300 0 3-2.100 5.800-6 6.300" />
    </svg>
  ),
  cal: (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="4" y="6" width="22" height="21" rx="4" />
      <path d="M10 3v6M20 3v6M4 13h22" />
      <path d="M10 18h.01M15 18h.01M10 22h.01M15 22h.01" strokeWidth="2.6" />
      <circle cx="23.500" cy="23.500" r="5.500" fill="#fff" />
      <path d="M21 23.600l1.800 1.800 3.200-3.600" />
    </svg>
  ),
  cart: (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 5h4.200l3.300 14.800h14.300l2.700-10.800H8.500" />
      <circle cx="12" cy="26" r="1.800" />
      <circle cx="23" cy="26" r="1.800" />
      <path d="M14 14.500h8M20 12.500l2 2-2 2M16 12.500l-2 2 2 2" strokeWidth="1.600" />
    </svg>
  ),
  family: (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="16" cy="11" r="4.500" />
      <path d="M7.500 27c0-5 3.800-8.300 8.500-8.300s8.500 3.300 8.500 8.300" />
      <circle cx="7" cy="13.500" r="3" />
      <path d="M2.500 24.500c.1-3.200 2-5.300 4.700-5.700" />
      <circle cx="25" cy="13.500" r="3" />
      <path d="M29.500 24.500c-.1-3.200-2-5.300-4.700-5.700" />
    </svg>
  ),
};

export function ChefLogo({ size = 62, className = "" }) {
  return (
    <div className={"lp-logo " + className} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 48 48" fill="none">
        <path
          d="M16 25.500h16V31a1 1 0 01-1 1H17a1 1 0 01-1-1v-5.500z"
          stroke="#fff" strokeWidth="2.200" strokeLinejoin="round"
        />
        <path
          d="M16 25.500c-4.600-.7-7.200-4-7.200-7.600 0-3.700 2.900-6.500 6.500-6.500.7 0 1.300.1 1.900.3C18.100 8.800 20.800 7 24 7s5.900 1.800 6.800 4.700c.6-.2 1.200-.3 1.900-.3 3.600 0 6.500 2.800 6.500 6.500 0 3.600-2.600 6.900-7.200 7.600"
          stroke="#fff" strokeWidth="2.200" strokeLinejoin="round" strokeLinecap="round"
        />
        <path d="M18.500 37c3.300 2.200 7.700 2.200 11 0" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}

const TILES = [
  ["hat", "Smart", "Recipes"],
  ["cal", "Meal", "Planner"],
  ["cart", "Grocery", "Shopping"],
  ["family", "Family", "Favorites"],
];

/**
 * Two-panel auth layout: photo hero on the left, form card on the right.
 * Used by the sign-in page and the email verify / password reset pages.
 */
export default function AuthShell({ children, title }) {
  const { t, lang, setLang } = useLang();
  return (
    <div className="lp">
      <section className="lp-hero">
        <div className="lp-hero-bg" aria-hidden>
          <i className="lp-leaf lp-leaf-l1" />
          <i className="lp-leaf lp-leaf-l2" />
          <i className="lp-leaf lp-leaf-r1" />
          <i className="lp-leaf lp-leaf-r2" />
          <i className="lp-leaf lp-leaf-r3" />
          <i className="lp-pot" />
          <i className="lp-shelf" />
        </div>

        <div className="lp-hero-body">
          <div className="lp-hero-brand">
            <svg className="lp-hat" viewBox="0 0 48 48" fill="none" aria-hidden>
              <path d="M16 25.500h16V31a1 1 0 01-1 1H17a1 1 0 01-1-1v-5.500z" stroke="#fff" strokeWidth="2.200" strokeLinejoin="round" />
              <path d="M16 25.500c-4.600-.7-7.200-4-7.200-7.600 0-3.700 2.900-6.500 6.500-6.500.7 0 1.300.1 1.900.3C18.100 8.800 20.800 7 24 7s5.900 1.800 6.800 4.700c.6-.2 1.200-.3 1.900-.3 3.600 0 6.500 2.800 6.500 6.500 0 3.600-2.600 6.900-7.200 7.600" stroke="#fff" strokeWidth="2.200" strokeLinejoin="round" strokeLinecap="round" />
              <path d="M18.500 37c3.300 2.200 7.700 2.200 11 0" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <span className="lp-hero-word">
              Deemona <b>Rasoi</b>
              <svg className="lp-sprout" viewBox="0 0 24 16" aria-hidden>
                <path d="M12 15c0-5 2-9 8-12-1 6-3 10-8 12z" fill="#5BAE3A" />
                <path d="M12 15C12 9 9 5 3 3c.4 5.500 3.400 9 9 12z" fill="#3E9A2C" />
              </svg>
            </span>
          </div>

          <h1 className="lp-headline">
            Plan, Cook &amp; Shop
            <br />
            for{" "}
            <span className="lp-accent">
              Your Family
              <svg className="lp-underline" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden>
                <path d="M3 14C60 5 170 3 296 8" stroke="#F59E0B" strokeWidth="3.500" strokeLinecap="round" fill="none" />
              </svg>
            </span>
            <svg className="lp-heart" viewBox="0 0 40 36" fill="none" aria-hidden>
              <path d="M20 33C8 24 3 17 3 11.500 3 6.500 6.800 3 11.200 3c3.400 0 6.200 1.900 8.800 5.500C22.600 4.900 25.400 3 28.800 3 33.200 3 37 6.500 37 11.500 37 17 32 24 20 33z" stroke="#F59E0B" strokeWidth="3" strokeLinejoin="round" />
            </svg>
          </h1>

          <p className="lp-lead">
            Your all-in-one kitchen companion — in your language, with recipes, meal plans, and smart shopping.
          </p>

          <div className="lp-tiles">
            {TILES.map(([icon, a, b]) => (
              <div key={icon} className={"lp-tile " + (icon === "cart" ? "green" : "")}>
                {Icon[icon]}
                <span>{a}<br />{b}</span>
              </div>
            ))}
          </div>
        </div>

        <img className="lp-food" src="/auth/hero-food.jpg" alt="" aria-hidden />
      </section>

      <section className="lp-right">
        <svg className="lp-orange-top" viewBox="0 0 330 340" preserveAspectRatio="xMaxYMin slice" aria-hidden>
          <defs>
            <linearGradient id="og1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFB547" />
              <stop offset="1" stopColor="#FBA23A" />
            </linearGradient>
          </defs>
          <path d="M118 0H330V160C300 156 262 176 232 214C205 250 170 270 120 288L0 300V84C40 70 92 42 118 0Z" fill="url(#og1)" />
          <ellipse cx="250" cy="92" rx="70" ry="64" fill="#FFC46B" opacity=".45" />
          <ellipse cx="300" cy="170" rx="60" ry="46" fill="#F7A035" opacity=".35" />
        </svg>
        <svg className="lp-orange-bottom" viewBox="0 0 140 120" preserveAspectRatio="xMaxYMax meet" aria-hidden>
          <path d="M20 120C26 78 70 44 140 36V120Z" fill="#FFB04A" />
        </svg>
        <img className="lp-sprig-top" src="/auth/leaf-top.png" alt="" aria-hidden />
        <img className="lp-sprig-bottom" src="/auth/leaf-bottom.png" alt="" aria-hidden />

        <label className="lp-lang">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20" />
          </svg>
          <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={t("lang.label")}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.native}</option>
            ))}
          </select>
          <svg className="lp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </label>

        <div className="lp-card-wrap">
          <div className="lp-card">
            <div className="lp-brand">
              <ChefLogo />
              <div>
                <div className="lp-name">Deemona <b>Rasoi</b></div>
                <div className="lp-sub">{t("auth.subtitle")}</div>
                <svg className="lp-swoosh" viewBox="0 0 150 10" aria-hidden>
                  <path d="M3 7C40 2 90 1 147 4" stroke="#6CBF4E" strokeWidth="3" strokeLinecap="round" fill="none" />
                </svg>
              </div>
            </div>
            {title && <h2 className="lp-title">{title}</h2>}
            {children}
          </div>
          <LegalLinks className="legal-links lp-legal" />
        </div>
      </section>
    </div>
  );
}
