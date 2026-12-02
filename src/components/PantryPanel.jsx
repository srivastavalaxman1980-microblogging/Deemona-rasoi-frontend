import { useEffect, useRef, useState } from "react";
import { api } from "../api/client.js";
import { GROCERY_CATEGORIES } from "../lib/constants.js";
import { useLang } from "../lib/i18n.jsx";

const Ic = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
);
const I = {
  box: <Ic><path d="M4 9h16v11H4zM3 5h18v4H3z" /><path d="M10 13h4" /></Ic>,
  plus: <Ic><path d="M12 5v14M5 12h14" /></Ic>,
  search: <Ic><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Ic>,
  scale: <Ic><path d="M12 4v16M6 20h12M5 8h14M5 8l-3 7a3 3 0 006 0zM19 8l-3 7a3 3 0 006 0z" /></Ic>,
  grid: <Ic><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></Ic>,
  cal: <Ic><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" /></Ic>,
  info: <Ic><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></Ic>,
};

export default function PantryPanel({ household }) {
  const { t } = useLang();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ item: "", quantity: "", category: "Vegetables", expiryDate: "" });
  const [adding, setAdding] = useState(false);
  const itemRef = useRef(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const list = await api.listPantry(household.id);
        if (alive) setItems(list);
      } catch (e) {
        if (alive) setError(e.message);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [household.id]);

  async function add() {
    const name = form.item.trim();
    if (!name) return;
    setAdding(true);
    setError("");
    try {
      const created = await api.addPantryItem(household.id, {
        item: name,
        quantity: form.quantity.trim(),
        category: form.category,
        ...(form.expiryDate ? { expiryDate: form.expiryDate } : {}),
      });
      setItems((prev) => [...prev, created]);
      setForm({ item: "", quantity: "", category: form.category, expiryDate: "" });
    } catch (e) {
      setError(e.message);
    } finally {
      setAdding(false);
    }
  }

  async function remove(id) {
    const snapshot = items;
    setItems((prev) => prev.filter((x) => x.id !== id)); // optimistic
    try {
      await api.deletePantryItem(id);
    } catch (e) {
      setItems(snapshot);
      setError(e.message);
    }
  }

  const onKeyDown = (e) => {
    if (e.key === "Enter") add();
  };

  return (
    <>
      <section className="phero">
        <span className="phero-ico">{I.box}</span>
        <div className="phero-copy">
          <h2>{t("pantry.title")}</h2>
          <p>Keep track of what you have at home. Add items, quantities and categories — and Rasoi will use this while planning meals and your grocery list.</p>
        </div>
        <img className="phero-img" src="/pantry/jars.jpg" alt="" />
      </section>

      <div className="card setup pantry-card">
        <div className="pantry-head">
          <span className="pantry-plus">{I.plus}</span>
          <h3>Add item to your pantry</h3>
          <span className="pantry-note2">{I.info}Anything here is subtracted from your grocery list when you build it.</span>
        </div>
        <div className="pantry-add">
          <label className="pf">
            {I.search}
            <input
              ref={itemRef}
              type="text"
              placeholder={t("pantry.itemPlaceholder")}
              value={form.item}
              onChange={(e) => setForm((p) => ({ ...p, item: e.target.value }))}
              onKeyDown={onKeyDown}
              aria-label="Item name"
            />
          </label>
          <label className="pf">
            {I.scale}
            <input
              type="text"
              placeholder="Qty (e.g. 1 kg)"
              value={form.quantity}
              onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
              onKeyDown={onKeyDown}
              aria-label="Quantity"
            />
          </label>
          <label className="pf pf-sel">
            {I.grid}
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              aria-label="Category"
            >
              {GROCERY_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="pf">
            {I.cal}
            <input
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
              aria-label="Expiry date (optional)"
              title="Expiry date (optional)"
            />
          </label>
          <button className="btn btn-primary pantry-addbtn" onClick={add} disabled={adding || !form.item.trim()}>
            {adding ? <span className="spin" /> : <>{I.plus}{t("pantry.add")}</>}
          </button>
        </div>
        {error && (
          <div className="err" style={{ marginTop: 14 }}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="card empty">
          <p>Loading your pantry…</p>
        </div>
      ) : items.length === 0 ? (
        <div className="card empty pantry-empty">
          <img src="/pantry/basket.png" alt="" />
          <div>
            <h3>Your pantry is empty</h3>
            <p>
              Add staples you keep on hand — rice, atta, oil, spices — and Rasoi won't put
              them on your shopping list.
            </p>
            <button className="pantry-first" onClick={() => itemRef.current?.focus()}>
              {I.plus}Add your first item
            </button>
          </div>
        </div>
      ) : (
        <div className="gcats">
          {GROCERY_CATEGORIES.map((cat) => {
            const inCat = items.filter((x) => x.category === cat);
            if (!inCat.length) return null;
            return (
              <div key={cat} className="card gcat">
                <h4>{cat}</h4>
                {inCat.map((x) => (
                  <div key={x.id} className="gitem pantry-item">
                    <span>
                      {x.item} <span className="q">{x.quantity}</span>
                      {x.expiryDate && (
                        <span className="q"> · exp {new Date(x.expiryDate).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
                      )}
                    </span>
                    <button
                      className="pantry-del"
                      onClick={() => remove(x.id)}
                      aria-label={"Remove " + x.item}
                      title="Remove"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
