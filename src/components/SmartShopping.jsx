import { useState } from "react";
import { api } from "../api/client.js";
import { useLang } from "../lib/i18n.jsx";

function dayText(n) {
  if (n < 0) return `expired ${-n} day${n === -1 ? "" : "s"} ago`;
  if (n === 0) return "expires today";
  return `${n} day${n === 1 ? "" : "s"} left`;
}

export default function SmartShopping({ household, plan }) {
  const { langObj } = useLang();
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    setBusy(true);
    setError("");
    try {
      setData(await api.smartShopping(household.id, plan?.id, langObj.name));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const totalSave = data ? data.savings.reduce((s, x) => s + x.saveInr, 0) : 0;

  return (
    <>
      <div className="section-h">
        <h2>Smart shopping</h2>
        <span className="note">Spot shortages, use food before it spoils, and trim the bill.</span>
      </div>

      <div className="card setup" style={{ marginBottom: 18 }}>
        <p style={{ marginTop: 0 }}>
          Rasoi compares your pantry with this plan's dishes and suggests what you may run short of and
          where to save. Add expiry dates in Pantry to get "use soon" alerts. These are estimates, so
          check them against what's really in your kitchen.
        </p>
        <button className="btn btn-primary" onClick={run} disabled={busy}>
          {busy ? <><span className="spin" />Analysing your kitchen…</> : data ? "Analyse again" : "Analyse my kitchen"}
        </button>
        {!plan && <div className="auth-hint" style={{ marginTop: 8 }}>Generate a meal plan first for better results.</div>}
        {error && <div className="err" style={{ marginTop: 14 }}><span>⚠️</span><span>{error}</span></div>}
      </div>

      {data && (
        <div className="gcats">
          <div className="card gcat">
            <h4>Use these soon</h4>
            {data.useSoon.length === 0 ? (
              <div className="auth-hint">Nothing is close to expiry. Add expiry dates in Pantry to track this.</div>
            ) : data.useSoon.map((x) => (
              <div key={x.item} className="gitem">
                <span>{x.item} <span className="q">{x.quantity}</span></span>
                <span className={"r " + (x.daysLeft < 0 ? "bad" : "")}>{dayText(x.daysLeft)}</span>
              </div>
            ))}
            {data.useSoon.length > 0 && (
              <div className="auth-hint" style={{ marginTop: 8 }}>Tip: open Cook now and tick "use pantry items expiring soon".</div>
            )}
          </div>

          <div className="card gcat">
            <h4>You may run short of</h4>
            {data.shortages.length === 0 ? (
              <div className="auth-hint">No clear shortages for this plan.</div>
            ) : data.shortages.map((x) => (
              <div key={x.item} className="gitem">
                <span>{x.item} <span className="q">{x.why}</span></span>
                <span className="r">{x.quantity}</span>
              </div>
            ))}
          </div>

          <div className="card gcat">
            <h4>Ways to save{totalSave > 0 ? ` (about ₹${totalSave})` : ""}</h4>
            {data.savings.length === 0 ? (
              <div className="auth-hint">No savings ideas right now.</div>
            ) : data.savings.map((x) => (
              <div key={x.item} className="gitem">
                <span>{x.item} <span className="q">{x.tip}</span></span>
                <span className="r">{x.saveInr ? `₹${x.saveInr}` : ""}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
