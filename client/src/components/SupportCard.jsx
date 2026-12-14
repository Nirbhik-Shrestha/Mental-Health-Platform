import { Link } from "react-router-dom";
import { useT } from "../i18n/context.js";
import { HELPLINES } from "../config/crisis.js";
import AskContactButton from "./AskContactButton.jsx";
import "./SupportCard.css";

const suicideLine = HELPLINES.find((line) => line.id === "suicide");

/**
 * A gentle check-in shown when someone's recent moods or posts suggest a hard time,
 * or when they write something that sounds like they may be at risk.
 */
export default function SupportCard({ reasons = [], onDismiss }) {
  const t = useT();
  const urgent = reasons.includes("risk");

  return (
    <aside className={`support-card ${urgent ? "support-card--urgent" : ""}`} aria-live="polite">
      <h2 className="support-card-title">{t(urgent ? "support.urgentTitle" : "support.title")}</h2>
      <p>{t(urgent ? "support.urgentBody" : "support.body")}</p>
      <div className="row">
        <a className="btn btn--danger" href={`tel:${suicideLine.tel}`}>
          {t("support.call", { number: suicideLine.number })}
        </a>
        <AskContactButton />
        <Link className="btn btn--secondary" to="/breathe">
          {t("support.breathe")}
        </Link>
        <Link className="btn btn--secondary" to="/safety-plan">
          {t("support.safetyPlan")}
        </Link>
        <Link className="btn btn--ghost" to="/crisis">
          {t("support.moreHelp")}
        </Link>
      </div>
      {onDismiss && (
        <button type="button" className="support-card-dismiss icon-btn" onClick={onDismiss} aria-label={t("common.dismiss")}>
          ×
        </button>
      )}
    </aside>
  );
}
