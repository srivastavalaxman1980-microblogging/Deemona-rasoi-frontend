import { useLang } from "../lib/i18n.jsx";

const I = (d) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
);
const ico = {
  fam: I(<><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><path d="M17 9a2.4 2.4 0 010 4.800M18 15c2 .6 3 2 3 4" /></>),
  leaf: I(<path d="M5 19C5 9 10 4 20 4c0 10-5 15-15 15zM5 19l8-8" />),
  pin: I(<><path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.500" /></>),
  heart: I(<path d="M12 20s-8-5-8-11a4.500 4.500 0 018-2.500A4.500 4.500 0 0120 9c0 6-8 11-8 11z" />),
  clock: I(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  cal: I(<><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" /></>),
  pen: I(<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" />),
  refresh: I(<path d="M20 11a8 8 0 00-14-4L4 9M4 4v5h5M4 13a8 8 0 0014 4l2-2M20 20v-5h-5" />),
};

export default function SummaryBar({ household, plan, busy, onEdit, onRegenerate }) {
  const { t } = useLang();
  const c = plan.constraints || household || {};
  return (
    <div className="card sumbar">
      <div className="tags">
        <span className="tag">{ico.fam}{c.adults}A · {c.kids}K</span>
        <span className="tag">{ico.leaf}{c.diet}</span>
        <span className="tag">{ico.pin}{c.region}</span>
        <span className="tag">{ico.heart}{c.goal}</span>
        <span className="tag">{ico.clock}≤{c.maxCookMin} min</span>
        {plan.occasion && plan.occasion !== "Regular week" && (
          <span className="tag">{plan.occasion}</span>
        )}
        {(c.allergies || []).map((a) => (
          <span key={a} className="tag">
            no {a.toLowerCase()}
          </span>
        ))}
        <span className="tag">{ico.cal}{plan.span === "month" ? "Monthly" : "Weekly"}</span>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn btn-ghost" onClick={onEdit}>
          {ico.pen}{t("common.edit")}
        </button>
        <button className="btn btn-primary" onClick={onRegenerate} disabled={busy}>
          {busy ? (
            <>
              <span className="spin" />
              Regenerating…
            </>
          ) : (
            <>{ico.refresh}{t("common.regenerate")}</>
          )}
        </button>
      </div>
    </div>
  );
}
