import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { useLang } from "../lib/i18n.jsx";

export default function KnowledgeExplorer() {
  const { lang } = useLang();
  const [stats, setStats] = useState(null);
  const [q, setQ] = useState("");
  const [ingredient, setIngredient] = useState("");
  const [region, setRegion] = useState("");
  const [veg, setVeg] = useState("");
  const [dishes, setDishes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sub, setSub] = useState("");
  const [subs, setSubs] = useState(null);
  const [subBusy, setSubBusy] = useState(false);

  useEffect(() => {
    api.kgStats().then(setStats).catch(() => {});
    search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function search() {
    setBusy(true);
    setError("");
    try {
      const params = {};
      if (q.trim()) params.q = q.trim();
      if (ingredient.trim()) params.ingredient = ingredient.trim();
      if (region) params.region = region;
      if (veg) params.veg = veg;
      setDishes(await api.kgDishes(params));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function findSubs(name) {
    const n = (name ?? sub).trim();
    if (!n) return;
    setSub(n);
    setSubBusy(true);
    try {
      setSubs(await api.kgSubstitutes(n));
    } catch (e) {
      setError(e.message);
    } finally {
      setSubBusy(false);
    }
  }

  const onEnter = (fn) => (e) => { if (e.key === "Enter") fn(); };

  return (
    <>
      <div className="section-h">
        <h2>Culinary explorer</h2>
        <span className="note">India's regional food knowledge, built from every dish Rasoi cooks up.</span>
      </div>

      {stats && (
        <div className="kg-stats">
          <div className="card"><b>{stats.dishes}</b><span>dishes</span></div>
          <div className="card"><b>{stats.ingredients}</b><span>ingredients</span></div>
          <div className="card"><b>{stats.regions.length}</b><span>regions</span></div>
        </div>
      )}

      <div className="card setup" style={{ marginBottom: 18 }}>
        <div className="kg-search">
          <input placeholder="Dish name" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onEnter(search)} />
          <input placeholder="Has ingredient (e.g. paneer)" value={ingredient} onChange={(e) => setIngredient(e.target.value)} onKeyDown={onEnter(search)} />
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">All regions</option>
            {(stats?.regions || []).map((r) => <option key={r.region} value={r.region}>{r.region} ({r.dishes})</option>)}
          </select>
          <select value={veg} onChange={(e) => setVeg(e.target.value)}>
            <option value="">Veg and non-veg</option>
            <option value="true">Vegetarian</option>
            <option value="false">Non-vegetarian</option>
          </select>
          <button className="btn btn-primary" onClick={search} disabled={busy}>{busy ? <span className="spin" /> : "Search"}</button>
        </div>
        {error && <div className="err" style={{ marginTop: 12 }}><span>⚠️</span><span>{error}</span></div>}
      </div>

      {dishes && dishes.length === 0 && (
        <div className="card empty">
          <p>Nothing here yet. The explorer fills up as you generate meal plans, recipes and quick meals, so cook something and check back.</p>
        </div>
      )}

      {dishes && dishes.length > 0 && (
        <div className="kg-list">
          {dishes.map((d) => (
            <div key={d.id} className="card kg-dish">
              <div className="kg-title">
                <span className={"vdot " + (d.isVeg === false ? "nonveg" : "veg")} aria-hidden />
                <b>{d.name}</b>
                {d.names[lang] && lang !== "en" && <span className="auth-hint"> · {d.names[lang]}</span>}
              </div>
              {d.regions.length > 0 && (
                <div className="chips" style={{ marginTop: 6 }}>
                  {d.regions.map((r) => <span key={r} className="chip on">{r}</span>)}
                </div>
              )}
              {d.ingredients.length > 0 && (
                <div className="chips" style={{ marginTop: 6 }}>
                  {d.ingredients.map((i) => (
                    <button key={i} className="chip" onClick={() => findSubs(i)} title="Find substitutes">{i}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="card setup" style={{ marginTop: 18 }}>
        <h3 className="disp" style={{ marginTop: 0 }}>Out of an ingredient?</h3>
        <div className="pantry-add" style={{ gridTemplateColumns: "2fr auto" }}>
          <input placeholder="e.g. paneer, curd, jaggery" value={sub} onChange={(e) => setSub(e.target.value)} onKeyDown={onEnter(() => findSubs())} />
          <button className="btn btn-primary" onClick={() => findSubs()} disabled={subBusy}>{subBusy ? <span className="spin" /> : "Find substitutes"}</button>
        </div>
        {subs && (
          <div style={{ marginTop: 12 }}>
            {subs.substitutes.length === 0 ? (
              <div className="auth-hint">No suggestions found.</div>
            ) : subs.substitutes.map((s) => (
              <div key={s.name} className="gitem"><span><b>{s.name}</b> <span className="q">{s.note}</span></span></div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
