import { MEAL_LABELS } from "../lib/constants.js";
import { dayProtein } from "../lib/nutrition.js";
import DishImage from "./DishImage.jsx";
import { useLang } from "../lib/i18n.jsx";

function SwapIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 1l4 4-4 4M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 01-4 4H3" />
    </svg>
  );
}

function openRecipe(mealId) {
  window.open(`?recipe=${encodeURIComponent(mealId)}`, "_blank", "noopener");
}

function Meal({ meal, showDivider, busy, onSwap, t, dim }) {
  return (
    <>
      {showDivider && <div className="mdiv" />}
      <div className={"meal" + (dim ? " dim" : "")}>
        <DishImage dishName={meal.dish} className="meal-thumb" />
        <div className="mtype">{t("meal." + meal.mealType) || MEAL_LABELS[meal.mealType] || meal.mealType}</div>
        <div className="mname">
          <span className={"vmark " + (meal.isVeg ? "v" : "n")}>
            <i />
          </span>
          <span>{meal.dish}</span>
        </div>
        <div className="macros">
          <span className="macro">
            <b>{meal.proteinG}</b>g protein
          </span>
          <span className="macro">
            <b>{meal.kcal}</b> kcal
          </span>
          <span className="macro">
            <b>{meal.cookMin}</b>m
          </span>
        </div>
        <button className="recipe-btn" onClick={() => openRecipe(meal.id)}>
          {t("menu.viewRecipe")}
        </button>
        <button
          className={"swap" + (busy ? " busy" : "")}
          title="Swap this dish"
          onClick={() => onSwap(meal.id)}
          disabled={busy}
          aria-label={"Swap " + meal.dish}
        >
          {busy ? (
            <span
              className="spin"
              style={{ borderColor: "rgba(37,107,78,.3)", borderTopColor: "var(--green)" }}
            />
          ) : (
            <SwapIcon />
          )}
        </button>
      </div>
    </>
  );
}

export default function WeekGrid({ plan, swappingId, onSwap, query = "" }) {
  const { t, langObj } = useLang();

  const dateFor = (dayIndex) => {
    if (!plan.weekStart) return null;
    const d = new Date(plan.weekStart + "T00:00:00");
    d.setDate(d.getDate() + dayIndex);
    return d;
  };
  const fmt = (d, opts) => {
    try {
      return new Intl.DateTimeFormat(langObj.voice, opts).format(d);
    } catch {
      return d.toDateString();
    }
  };
  const first = dateFor(0);
  const last = dateFor((plan.days?.length || 1) - 1);
  const range =
    first && last
      ? `${fmt(first, { day: "numeric", month: "short" })} \u2013 ${fmt(last, { day: "numeric", month: "short" })}`
      : null;
  return (
    <>
      <div className="section-h">
        <h2>{plan.span === "month" ? t("menu.monthTitle") : t("menu.weekTitle")}</h2>
        <span className="note">
          {range && <span className="menu-range">{range}</span>}
          Tap a dish's recipe, or hover to swap it &middot;{" "}
          <span style={{ color: "var(--green)" }}>&#9673; veg</span> &middot;{" "}
          <span style={{ color: "var(--chili)" }}>&#9650; non-veg</span>
        </span>
      </div>

      <div className="week">
        {plan.days.map((day) => (
          <div key={day.id} className="card day">
            <div className="dh">
              <span className="dn">
                {(() => {
                  const d = dateFor(day.dayIndex);
                  return d ? fmt(d, { weekday: "short", day: "numeric", month: "short" }) : day.label;
                })()}
              </span>
              <span className="dp">{dayProtein(day)}g protein</span>
            </div>
            <div className="meals">
              {day.meals.map((meal, i) => (
                <Meal
                  key={meal.id}
                  meal={meal}
                  showDivider={i > 0}
                  busy={swappingId === meal.id}
                  onSwap={onSwap}
                  t={t}
                  dim={!!query.trim() && !meal.dish.toLowerCase().includes(query.trim().toLowerCase())}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
