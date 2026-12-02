import { useState } from "react";
import {
  ALLERGENS,
  DEFAULT_HOUSEHOLD,
  DIETS,
  GOALS,
  OCCASIONS,
  REGION_GROUPS,
  TIMES,
} from "../lib/constants.js";
import { useLang } from "../lib/i18n.jsx";

const Ic = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
);
const ICON = {
  fam: <Ic><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><path d="M17 9a2.4 2.4 0 010 4.8M18 15c2 .6 3 2 3 4" /></Ic>,
  coin: <Ic><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v6c0 1.7 3 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3 3 7 3s7-1.3 7-3v-6" /></Ic>,
  leaf: <Ic><path d="M5 19C5 9 10 4 20 4c0 10-5 15-15 15zM5 19l8-8" /></Ic>,
  bowl: <Ic><path d="M3 13h18a9 9 0 01-18 0zM12 5v3M8 7l1 2M16 7l-1 2" /></Ic>,
  heart: <Ic><path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z" /></Ic>,
  clock: <Ic><circle cx="12" cy="13" r="8" /><path d="M12 9v4l3 2M9 3h6" /></Ic>,
  cal: <Ic><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" /></Ic>,
  warn: <Ic><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18v.01" /></Ic>,
  layers: <Ic><path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" /></Ic>,
  check: <Ic><path d="M5 12l5 5 9-10" /></Ic>,
  arrow: <Ic><path d="M5 12h14M13 6l6 6-6 6" /></Ic>,
  target: <Ic><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></Ic>,
};

export default function SetupForm({ household, busy, error, onGenerate, onCancel }) {
  const { t } = useLang();
  const initial = household || DEFAULT_HOUSEHOLD;
  const [form, setForm] = useState({
    name: initial.name,
    adults: initial.adults,
    kids: initial.kids,
    diet: initial.diet,
    region: initial.region,
    maxCookMin: initial.maxCookMin,
    goal: initial.goal,
    dailyBudgetInr: initial.dailyBudgetInr,
    allergies: initial.allergies || [],
  });
  const [occasion, setOccasion] = useState("Regular week");
  const [span, setSpan] = useState("week");
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const [startDate, setStartDate] = useState(todayISO());

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const toggleAllergy = (a) =>
    setForm((p) => ({
      ...p,
      allergies: p.allergies.includes(a)
        ? p.allergies.filter((x) => x !== a)
        : [...p.allergies, a],
    }));

  const proteinTarget =
    form.adults * (form.goal === "Muscle gain" ? 68 : 55) + form.kids * 32;

  const submit = () => onGenerate(form, { occasion, span, startDate });

  return (
    <div className="card setup">
      <svg className="setup-wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden><path d="M0 90C80 40 150 120 250 70S370 20 400 50V120H0z" fill="#fdeedd" /><path d="M120 120C200 80 300 110 400 70V120z" fill="#f3e8fb" /></svg>
      <div className="setup-head">
        <span className="setup-ico">{ICON.cal}</span>
        <div>
          <div className="disp lede">{t("setup.lede")}</div>
          <div className="desc">{t("setup.desc")}</div>
        </div>
        <svg className="setup-art" viewBox="0 0 120 90" aria-hidden>
          <ellipse cx="38" cy="70" rx="30" ry="14" fill="#efe6fb" />
          <rect x="52" y="8" width="44" height="58" rx="6" fill="#ffb23f" />
          <rect x="57" y="16" width="34" height="46" rx="3" fill="#fff" />
          <path d="M62 28h22M62 38h22M62 48h14" stroke="#c9b3ea" strokeWidth="3" strokeLinecap="round" />
          <path d="M60 4v8M74 4v8M88 4v8" stroke="#6d28d9" strokeWidth="3" strokeLinecap="round" />
          <path d="M70 64h40l-5 20H75z" fill="#ff8a1f" />
          <path d="M80 64l-4-9M100 64l6-10" stroke="#2f8f57" strokeWidth="3" strokeLinecap="round" />
          <circle cx="76" cy="54" r="6" fill="#e5412d" />
          <ellipse cx="104" cy="52" rx="5" ry="8" fill="#ff7a1a" />
        </svg>
      </div>

      <div className="grid">
        <div className="field f-pu">
          <label><span className="fico">{ICON.fam}</span>{t("setup.household")}</label>
          <div className="steppers">
            <div className="stepper">
              <button onClick={() => set("adults", Math.max(1, form.adults - 1))} aria-label="Fewer adults">
                −
              </button>
              <span className="val">{form.adults}</span>
              <span className="lbl">{t("setup.adults")}</span>
              <button onClick={() => set("adults", Math.min(12, form.adults + 1))} aria-label="More adults">
                +
              </button>
            </div>
            <div className="stepper">
              <button onClick={() => set("kids", Math.max(0, form.kids - 1))} aria-label="Fewer kids">
                −
              </button>
              <span className="val">{form.kids}</span>
              <span className="lbl">{t("setup.kids")}</span>
              <button onClick={() => set("kids", Math.min(12, form.kids + 1))} aria-label="More kids">
                +
              </button>
            </div>
          </div>
        </div>

        <div className="field f-or">
          <label><span className="fico">{ICON.coin}</span>
            {t("setup.budget")} <span className="hint">(₹)</span>
          </label>
          <input
            type="number"
            min="0"
            step="50"
            value={form.dailyBudgetInr}
            onChange={(e) => set("dailyBudgetInr", Number(e.target.value) || 0)}
          />
        </div>

        <div className="field f-pu">
          <label><span className="fico">{ICON.leaf}</span>{t("setup.diet")}</label>
          <div className="chips">
            {DIETS.map((d) => (
              <button
                key={d}
                className={"chip" + (form.diet === d ? " on" : "")}
                onClick={() => set("diet", d)}
              >
                {form.diet === d && ICON.check}{d}
              </button>
            ))}
          </div>
        </div>

        <div className="field f-or">
          <label><span className="fico">{ICON.bowl}</span>{t("setup.cuisine")}</label>
          <select value={form.region} onChange={(e) => set("region", e.target.value)}>
            {REGION_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="field f-pu">
          <label><span className="fico">{ICON.heart}</span>{t("setup.goal")}</label>
          <select value={form.goal} onChange={(e) => set("goal", e.target.value)}>
            {GOALS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>

        <div className="field f-pu">
          <label><span className="fico">{ICON.clock}</span>
            {t("setup.cooktime")} <span className="hint">{t("setup.permeal")}</span>
          </label>
          <div className="chips">
            {TIMES.map((t) => (
              <button
                key={t}
                className={"chip" + (form.maxCookMin === t ? " on" : "")}
                onClick={() => set("maxCookMin", t)}
              >
                {form.maxCookMin === t && ICON.check}{t} min
              </button>
            ))}
          </div>
        </div>

        <div className="field f-or">
          <label><span className="fico">{ICON.cal}</span>
            {t("setup.thisweek")}
          </label>
          <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
            {OCCASIONS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>

        <div className="field f-or">
          <label><span className="fico">{ICON.warn}</span>{t("setup.allergies")}</label>
          <div className="chips">
            {ALLERGENS.map((a) => (
              <button
                key={a}
                className={"chip warn" + (form.allergies.includes(a) ? " on" : "")}
                onClick={() => toggleAllergy(a)}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="field f-pu">
          <label><span className="fico">{ICON.cal}</span>{t("setup.startdate")}</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value || todayISO())}
          />
        </div>

        <div className="field f-pu">
          <label><span className="fico">{ICON.layers}</span>{t("setup.planlength")}</label>
          <div className="segmented" role="group" aria-label="Plan length">
            <button className={span === "week" ? "on" : ""} onClick={() => setSpan("week")}>
              {span === "week" && ICON.check}{t("setup.week")}
            </button>
            <button className={span === "month" ? "on" : ""} onClick={() => setSpan("month")}>
              {span === "month" && ICON.check}{t("setup.month")}
            </button>
          </div>
        </div>
      </div>

      <div className="cta">
        <button className="btn btn-primary" onClick={submit} disabled={busy}>
          {busy ? (
            <>
              <span className="spin" />
              {t("setup.cooking")}
            </>
          ) : (
            <>{span === "month" ? t("setup.generateMonth") : t("setup.generate")}{ICON.arrow}</>
          )}
        </button>
        {household && onCancel && (
          <button className="btn btn-ghost" onClick={onCancel}>
            {t("common.cancel")}
          </button>
        )}
        <span className="cta-note">
          {ICON.target}Target ~{proteinTarget}g protein/day for the household
        </span>
      </div>

      {error && (
        <div className="err">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
