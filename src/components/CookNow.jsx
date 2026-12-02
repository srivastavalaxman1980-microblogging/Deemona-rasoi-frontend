import { useEffect, useRef, useState } from "react";
import { api } from "../api/client.js";
import { useLang } from "../lib/i18n.jsx";
import { DishCard } from "./DishImage.jsx";

const SR =
  typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const EXAMPLES = [
  "What can I cook in 15 minutes using potatoes, tomatoes and paneer?",
  "Quick dinner with eggs and spinach in 20 minutes",
  "Something light with rice and dal in 30 minutes",
];

export default function CookNow({ household }) {
  const { langObj } = useLang();
  const [text, setText] = useState("");
  const [minutes, setMinutes] = useState(20);
  const [useExpiring, setUseExpiring] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [meal, setMeal] = useState(null);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  useEffect(() => () => { try { recRef.current?.abort(); } catch {} }, []);

  function toggleMic() {
    if (!SR) return;
    if (listening) {
      try { recRef.current?.stop(); } catch {}
      return;
    }
    const r = new SR();
    r.lang = langObj.voice;
    r.interimResults = false;
    r.onresult = (e) => {
      const heard = e.results?.[0]?.[0]?.transcript || "";
      if (heard) setText((prev) => (prev ? prev + " " : "") + heard);
    };
    r.onend = () => setListening(false);
    r.onerror = (e) => {
      setListening(false);
      if (e.error === "not-allowed") setError("Microphone is blocked. Allow mic access for this site.");
      else if (e.error === "language-not-supported")
        setError("This device can't recognise " + langObj.native + " speech. Please type instead.");
    };
    recRef.current = r;
    setError("");
    setListening(true);
    try { r.start(); } catch { setListening(false); }
  }

  async function go(avoid) {
    if (!text.trim() && !useExpiring) {
      setError("Tell me what you have, for example: potatoes, tomatoes and paneer.");
      return;
    }
    setError("");
    setBusy(true);
    setMeal(null);
    try {
      setMeal(
        await api.quickMeal(household.id, {
          text: text.trim() || undefined,
          minutes,
          useExpiring,
          language: langObj.name,
          ...(typeof avoid === "string" ? { avoid } : {}),
        })
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="section-h">
        <h2>Cook now</h2>
        <span className="note">Tell me what you have and how long you've got.</span>
      </div>

      <div className="card setup" style={{ marginBottom: 18 }}>
        <div className="cook-box">
          <textarea
            rows={2}
            value={text}
            placeholder="What can I cook in 15 minutes using potatoes, tomatoes and paneer?"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(); } }}
            aria-label="What do you have?"
          />
          {SR && (
            <button
              className={"va-mic" + (listening ? " on" : "")}
              onClick={toggleMic}
              title={listening ? "Stop" : "Speak in " + langObj.native}
              aria-label="Speak your ingredients"
              type="button"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
              </svg>
            </button>
          )}
        </div>

        <div className="chips" style={{ marginTop: 10 }}>
          {EXAMPLES.map((ex) => (
            <button key={ex} className="chip" onClick={() => setText(ex)} type="button">{ex}</button>
          ))}
        </div>

        <div className="cook-opts">
          <label>
            Time available
            <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {[10, 15, 20, 30, 45, 60].map((m) => (
                <option key={m} value={m}>{m} min</option>
              ))}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={useExpiring} onChange={(e) => setUseExpiring(e.target.checked)} />
            Also use pantry items expiring soon
          </label>
          <button className="btn btn-primary" onClick={() => go()} disabled={busy}>
            {busy ? <><span className="spin" />Cooking up an idea…</> : "Find a dish"}
          </button>
        </div>
        <div className="auth-hint">
          If you mention a time in your sentence, that time is used. Pantry staples like salt, oil and basic masalas are assumed.
        </div>

        {error && (
          <div className="err" style={{ marginTop: 14 }}><span>⚠️</span><span>{error}</span></div>
        )}
      </div>

      {meal && (
        <div className="card cook-result">
          <div className="cook-hero">
            {meal.image?.url ? (
              <img src={meal.image.url} alt={meal.dishNameEn} loading="lazy" />
            ) : (
              <DishCard dishName={meal.dishNameEn} className="cook-hero-card" />
            )}
          </div>
          <div className="cook-body">
            <h3 className="disp">
              <span className={"vdot " + (meal.isVeg ? "veg" : "nonveg")} aria-hidden /> {meal.dishName}
            </h3>
            {meal.dishName !== meal.dishNameEn && <div className="auth-hint">{meal.dishNameEn}</div>}
            <div className="cook-meta">
              <span>⏱ {meal.totalMin} min</span>
              <span>🍽 serves {meal.servings}</span>
              <span>💪 {meal.proteinG} g protein</span>
              <span>🔥 {meal.kcal} kcal</span>
            </div>
            <p>{meal.description}</p>

            <h4>Ingredients</h4>
            <div className="cook-ings">
              {meal.ingredients.map((i, idx) => (
                <div key={idx} className={"cook-ing " + (i.have ? "have" : "need")}>
                  {i.image ? <img src={i.image} alt="" loading="lazy" /> : <span className="cook-ing-ph" aria-hidden>🥣</span>}
                  <div>
                    <div className="cook-ing-name">{i.name}</div>
                    <div className="cook-ing-q">{i.quantity}</div>
                  </div>
                  <span className="cook-badge">{i.have ? "have" : "need"}</span>
                </div>
              ))}
            </div>

            <h4>Method</h4>
            <ol className="cook-steps">
              {meal.steps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
            {meal.tips.length > 0 && (
              <div className="auth-notice">{meal.tips.join(" · ")}</div>
            )}
            {meal.image?.creditName && (
              <div className="auth-hint">
                Photo: <a href={meal.image.creditUrl} target="_blank" rel="noreferrer">{meal.image.creditName}</a> on Pexels
              </div>
            )}
            <button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={() => go(meal.dishNameEn)} disabled={busy}>
              Show me another idea
            </button>
          </div>
        </div>
      )}
    </>
  );
}
