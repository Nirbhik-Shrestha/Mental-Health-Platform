import { Link } from "react-router-dom";
import { FiPhone, FiExternalLink } from "react-icons/fi";
import { useAuth } from "../context/auth.js";
import { useT } from "../i18n/context.js";
import { HELPLINES, RESOURCES } from "../config/crisis.js";
import AskContactButton from "../components/AskContactButton.jsx";
import "./Crisis.css";

// Public page: must work without logging in.
export default function Crisis() {
  const t = useT();
  const { user } = useAuth();
  const grounding = t("crisis.groundingSteps");

  return (
    <div className="page page--narrow crisis">
      <header className="crisis-hero">
        <h1>{t("crisis.title")}</h1>
        <p>{t("crisis.subtitle")}</p>
        <p className="crisis-emergency">
          <strong>{t("crisis.emergency")}</strong>
        </p>
      </header>

      <section aria-labelledby="helplines-title" className="stack">
        <h2 id="helplines-title">{t("crisis.helplinesTitle")}</h2>
        <ul className="helplines">
          {HELPLINES.map((line) => (
            <li key={line.id}>
              <a className="helpline card" href={`tel:${line.tel}`}>
                <span className="helpline-icon" aria-hidden="true">
                  <FiPhone />
                </span>
                <span className="helpline-text">
                  <strong>{t(`crisis.helplines.${line.id}.name`)}</strong>
                  <span className="small muted">{t(`crisis.helplines.${line.id}.description`)}</span>
                </span>
                <span className="helpline-number">{line.number}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="small muted">{t("crisis.hoursNote")}</p>
      </section>

      <section className="card crisis-now" aria-labelledby="now-title">
        <h2 id="now-title">{t("crisis.rightNowTitle")}</h2>
        <div className="row">
          <AskContactButton className="btn" />
          <Link to="/breathe" className="btn">
            {t("crisis.breathe")}
          </Link>
          {user && (
            <Link to="/safety-plan" className="btn btn--secondary">
              {t("crisis.openSafetyPlan")}
            </Link>
          )}
          <Link to="/directory" className="btn btn--secondary">
            {t("crisis.findCenter")}
          </Link>
        </div>

        <h3>{t("crisis.groundingTitle")}</h3>
        <p className="muted">{t("crisis.groundingIntro")}</p>
        <ol className="grounding">
          {Array.isArray(grounding) && grounding.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>

      <section aria-labelledby="resources-title">
        <h2 id="resources-title">{t("crisis.resourcesTitle")}</h2>
        <ul className="crisis-resources">
          {RESOURCES.map((resource) => (
            <li key={resource.id}>
              <a href={resource.url} target="_blank" rel="noopener noreferrer">
                {t(`crisis.resources.${resource.id}`)} <FiExternalLink aria-hidden="true" />
                <span className="sr-only">{t("common.opensInNewTab")}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
