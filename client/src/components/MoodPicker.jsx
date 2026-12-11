import { MOODS } from "../lib/moods.js";
import { useT } from "../i18n/context.js";
import "./MoodPicker.css";

/** Radio-style mood buttons. */
export default function MoodPicker({ value, onChange, disabled, size = "large" }) {
  const t = useT();
  return (
    <div className={`mood-picker mood-picker--${size}`} role="radiogroup" aria-label={t("mood.pick")}>
      {MOODS.map((mood) => (
        <button
          key={mood.id}
          type="button"
          role="radio"
          aria-checked={value === mood.id}
          className="mood-option"
          style={{ "--mood-color": mood.color }}
          onClick={() => onChange(value === mood.id && size === "small" ? null : mood.id)}
          disabled={disabled}
        >
          <span className="mood-emoji" aria-hidden="true">
            {mood.emoji}
          </span>
          <span className="mood-label">{t(`moods.${mood.id}`)}</span>
        </button>
      ))}
    </div>
  );
}
