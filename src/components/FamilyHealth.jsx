import { useEffect, useState } from "react";
import { api } from "../api/client.js";

const CONDITION_LABELS = {
  diabetes: "Diabetes",
  prediabetes: "Pre-diabetes",
  high_cholesterol: "High cholesterol",
  hypertension: "High blood pressure",
  thyroid: "Thyroid",
  pcos: "PCOS",
  kidney_disease: "Kidney disease",
  heart_disease: "Heart disease",
  gout: "Gout",
  anemia: "Anaemia",
};

const KINDS = {
  glucose_fasting: { label: "Fasting glucose", unit: "mg/dL" },
  glucose_post_meal: { label: "Post-meal glucose", unit: "mg/dL" },
  bp: { label: "Blood pressure", unit: "mmHg" },
  weight_kg: { label: "Weight", unit: "kg" },
  ldl: { label: "LDL cholesterol", unit: "mg/dL" },
  hba1c: { label: "HbA1c", unit: "%" },
  steps: { label: "Daily steps", unit: "steps" },
};

const GOALS = ["Weight loss", "Muscle gain", "Maintain weight", "Endurance", "General fitness"];

const emptyForm = {
  name: "", age: "", allergies: "", consentHealth: false,
  conditions: [], fitnessGoal: "", heightCm: "", weightKg: "",
};

function fmtReading(r) {
  const k = KINDS[r.kind];
  const v = r.kind === "bp" ? `${r.value}/${r.value2}` : r.value;
  return `${v} ${k.unit}`;
}

function Readings({ member }) {
  const [list, setList] = useState([]);
  const [kind, setKind] = useState("glucose_fasting");
  const [v1, setV1] = useState("");
  const [v2, setV2] = useState("");
  const [alert, setAlert] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.listReadings(member.id).then(setList).catch(() => setList([]));
  }, [member.id]);

  async function add() {
    setError("");
    setAlert("");
    const value = Number(v1);
    if (!v1 || Number.isNaN(value)) return setError("Enter a number.");
    if (kind === "bp" && (!v2 || Number.isNaN(Number(v2)))) return setError("Enter both blood pressure numbers.");
    setBusy(true);
    try {
      const body = { kind, value };
      if (kind === "bp") body.value2 = Number(v2);
      const r = await api.addReading(member.id, body);
      setList((p) => [r.reading, ...p]);
      if (r.alert) setAlert(r.alert);
      setV1("");
      setV2("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    const snap = list;
    setList((p) => p.filter((x) => x.id !== id));
    try { await api.deleteReading(id); } catch { setList(snap); }
  }

  return (
    <div className="fh-readings">
      <h5>Log a reading</h5>
      <div className="fh-read-row">
        <select value={kind} onChange={(e) => { setKind(e.target.value); setV2(""); }}>
          {Object.entries(KINDS).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}
        </select>
        <input type="number" inputMode="decimal" placeholder={kind === "bp" ? "Top (systolic)" : KINDS[kind].unit}
          value={v1} onChange={(e) => setV1(e.target.value)} />
        {kind === "bp" && (
          <input type="number" inputMode="decimal" placeholder="Bottom (diastolic)" value={v2} onChange={(e) => setV2(e.target.value)} />
        )}
        <button className="btn btn-primary" onClick={add} disabled={busy}>Add</button>
      </div>
      {alert && <div className="err" style={{ marginTop: 10 }}><span>🚨</span><span>{alert}</span></div>}
      {error && <div className="err" style={{ marginTop: 10 }}><span>⚠️</span><span>{error}</span></div>}
      {list.length > 0 && (
        <div className="fh-read-list">
          {list.slice(0, 8).map((r) => (
            <div key={r.id} className="gitem">
              <span>{KINDS[r.kind].label}: <b>{fmtReading(r)}</b>{" "}
                <span className="q">{new Date(r.measuredAt).toLocaleDateString()}</span></span>
              <button className="pantry-del" onClick={() => remove(r.id)} aria-label="Delete reading" title="Delete">×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FamilyHealth({ household }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null); // null = closed, else {id?, ...}
  const [open, setOpen] = useState(null); // member id with readings open
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.listMembers(household.id)
      .then((r) => setMembers(r.members))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [household.id]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const minor = form && form.age !== "" && Number(form.age) < 18;

  function edit(m) {
    setForm({
      id: m.id, name: m.name, age: m.age ?? "", allergies: (m.allergies || []).join(", "),
      consentHealth: m.consentHealth, conditions: m.conditions || [],
      fitnessGoal: m.fitnessGoal || "", heightCm: m.heightCm ?? "", weightKg: m.weightKg ?? "",
    });
  }

  async function save() {
    if (!form.name.trim()) return setError("Please enter a name.");
    setError("");
    setSaving(true);
    const health = form.consentHealth && !minor;
    const body = {
      name: form.name.trim(),
      age: form.age === "" ? null : Number(form.age),
      allergies: form.allergies.split(",").map((s) => s.trim()).filter(Boolean),
      consentHealth: health,
      conditions: health ? form.conditions : [],
      fitnessGoal: health && form.fitnessGoal ? form.fitnessGoal : null,
      heightCm: health && form.heightCm !== "" ? Number(form.heightCm) : null,
      weightKg: health && form.weightKg !== "" ? Number(form.weightKg) : null,
    };
    try {
      if (form.id) {
        const m = await api.updateMember(form.id, body);
        setMembers((p) => p.map((x) => (x.id === m.id ? m : x)));
      } else {
        const m = await api.createMember(household.id, body);
        setMembers((p) => [...p, m]);
      }
      setForm(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(m) {
    if (!window.confirm(`Remove ${m.name} and all their health data?`)) return;
    try {
      await api.deleteMember(m.id);
      setMembers((p) => p.filter((x) => x.id !== m.id));
    } catch (e) {
      setError(e.message);
    }
  }

  const bmi = (m) =>
    m.heightCm && m.weightKg ? (m.weightKg / Math.pow(m.heightCm / 100, 2)).toFixed(1) : null;

  return (
    <>
      <div className="section-h">
        <h2>Family nutrition</h2>
        <span className="note">Add the people you cook for, and every meal plan adapts to them.</span>
      </div>

      <div className="card fh-note">
        Rasoi uses these details only to shape meal suggestions. It is <b>not medical advice</b> and
        does not replace your doctor or dietitian. Health details are optional, saved only with the
        person's consent, never stored for anyone under 18, and sent to our AI provider without
        names. See the <a href="/?page=privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.
      </div>

      {error && <div className="err" style={{ marginBottom: 14 }}><span>⚠️</span><span>{error}</span></div>}

      {loading ? (
        <div className="card empty"><p>Loading…</p></div>
      ) : (
        <div className="fh-grid">
          {members.map((m) => (
            <div key={m.id} className="card fh-card">
              <div className="fh-head">
                <div>
                  <div className="disp fh-name">{m.name}</div>
                  <div className="auth-hint">
                    {m.age !== null ? `${m.age} years` : m.ageGroup}
                    {bmi(m) ? ` · BMI ${bmi(m)}` : ""}
                    {m.fitnessGoal ? ` · ${m.fitnessGoal}` : ""}
                  </div>
                </div>
                <div className="fh-actions">
                  <button className="btn btn-ghost" onClick={() => edit(m)}>Edit</button>
                  <button className="pantry-del" onClick={() => remove(m)} aria-label={"Remove " + m.name} title="Remove">×</button>
                </div>
              </div>
              {(m.conditions.length > 0 || m.allergies.length > 0) && (
                <div className="chips" style={{ marginTop: 8 }}>
                  {m.conditions.map((c) => <span key={c} className="chip on">{CONDITION_LABELS[c] || c}</span>)}
                  {m.allergies.map((a) => <span key={a} className="chip on warn">Allergy: {a}</span>)}
                </div>
              )}
              {m.consentHealth && (
                <>
                  <button className="auth-toggle" style={{ textAlign: "left" }} onClick={() => setOpen(open === m.id ? null : m.id)}>
                    {open === m.id ? "Hide readings" : "Log glucose, blood pressure, weight…"}
                  </button>
                  {open === m.id && <Readings member={m} />}
                </>
              )}
            </div>
          ))}

          {members.length === 0 && !form && (
            <div className="card empty">
              <p>No family members added yet. Add someone to personalise your plans, for example a parent with diabetes or a child with an allergy.</p>
            </div>
          )}
        </div>
      )}

      {!form && (
        <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setForm({ ...emptyForm })}>
          + Add a family member
        </button>
      )}

      {form && (
        <div className="card setup" style={{ marginTop: 14 }}>
          <h3 className="disp" style={{ marginTop: 0 }}>{form.id ? "Edit member" : "New family member"}</h3>
          <div className="fh-form">
            <div className="field"><label>Name</label>
              <input value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
            <div className="field"><label>Age</label>
              <input type="number" min="0" max="120" value={form.age} onChange={(e) => set("age", e.target.value)} /></div>
            <div className="field fh-wide"><label>Allergies (comma separated)</label>
              <input value={form.allergies} placeholder="e.g. peanuts, milk" onChange={(e) => set("allergies", e.target.value)} /></div>
          </div>

          {minor ? (
            <div className="auth-hint" style={{ marginTop: 12 }}>
              For anyone under 18 we only keep name, age and allergies. Health details aren't stored.
            </div>
          ) : (
            <>
              <label className="check" style={{ marginTop: 14 }}>
                <input type="checkbox" checked={form.consentHealth} onChange={(e) => set("consentHealth", e.target.checked)} />
                I consent to Rasoi storing this adult's health details to personalise meals. I can withdraw this any time, which deletes the data.
              </label>
              {form.consentHealth && (
                <>
                  <div className="chips" style={{ marginTop: 12 }}>
                    {Object.entries(CONDITION_LABELS).map(([k, label]) => (
                      <button key={k} type="button"
                        className={"chip" + (form.conditions.includes(k) ? " on" : "")}
                        onClick={() => set("conditions", form.conditions.includes(k) ? form.conditions.filter((c) => c !== k) : [...form.conditions, k])}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="fh-form" style={{ marginTop: 12 }}>
                    <div className="field"><label>Fitness goal</label>
                      <select value={form.fitnessGoal} onChange={(e) => set("fitnessGoal", e.target.value)}>
                        <option value="">None</option>
                        {GOALS.map((g) => <option key={g}>{g}</option>)}
                      </select></div>
                    <div className="field"><label>Height (cm)</label>
                      <input type="number" value={form.heightCm} onChange={(e) => set("heightCm", e.target.value)} /></div>
                    <div className="field"><label>Weight (kg)</label>
                      <input type="number" value={form.weightKg} onChange={(e) => set("weightKg", e.target.value)} /></div>
                  </div>
                </>
              )}
            </>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? <span className="spin" /> : "Save"}</button>
            <button className="btn btn-ghost" onClick={() => { setForm(null); setError(""); }}>Cancel</button>
          </div>
        </div>
      )}

      <div className="auth-hint" style={{ marginTop: 14 }}>
        Smartwatch and glucose-monitor syncing isn't available yet. For now, log readings by hand and plans adapt to recent averages.
      </div>
    </>
  );
}
