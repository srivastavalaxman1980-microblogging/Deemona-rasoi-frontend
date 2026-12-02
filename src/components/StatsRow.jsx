const Ic = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
);

export default function StatsRow({ stats, grocery, spanLabel }) {
  if (!stats) return null;
  const ringDash = Math.min(100, stats.proteinPctOfTarget);
  const costLabel = spanLabel === "month" ? "Est. monthly cost" : "Est. weekly cost";

  return (
    <div className="stats">
      <div className="card stat protein">
        <div className="ring" aria-hidden>
          <svg viewBox="0 0 52 52" width="52" height="52">
            <circle cx="26" cy="26" r="22" fill="none" stroke="var(--line)" strokeWidth="6" />
            <circle
              cx="26"
              cy="26"
              r="22"
              fill="none"
              stroke="var(--green)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${(ringDash / 100) * 138} 138`}
              transform="rotate(-90 26 26)"
            />
          </svg>
          <div className="ringtxt">{stats.proteinPctOfTarget}%</div>
        </div>
        <div>
          <div className="k">Protein / day</div>
          <div className="v">
            {stats.avgProteinDay}
            <span className="u">g</span>
          </div>
          <div className="u">of ~{stats.target}g target</div>
        </div>
      </div>

      <div className="card stat s-cal">
        <span className="sico"><Ic><path d="M12 3c1 4 5 6 5 11a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z" /></Ic></span>
        <div className="k">Calories / person</div>
        <div className="v">
          {stats.avgKcalPerson}
          <span className="u">kcal</span>
        </div>
        <div className="u">avg per day</div>
      </div>

      <div className="card stat s-veg">
        <span className="sico"><Ic><path d="M5 19C5 9 10 4 20 4c0 10-5 15-15 15zM5 19l8-8" /></Ic></span>
        <div className="k">Vegetarian</div>
        <div className="v">
          {stats.vegPct}
          <span className="u">%</span>
        </div>
        <div className="u">of all meals</div>
      </div>

      <div className="card stat s-cost">
        <span className="sico"><Ic><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v6c0 1.700 3 3 7 3s7-1.300 7-3V6M5 12v6c0 1.700 3 3 7 3s7-1.300 7-3v-6" /></Ic></span>
        <div className="k">{costLabel}</div>
        <div className="v">
          {grocery ? "₹" + grocery.totalInr.toLocaleString("en-IN") : "—"}
        </div>
        <div className="u">{grocery ? "from grocery list" : "build list below"}</div>
      </div>
    </div>
  );
}
