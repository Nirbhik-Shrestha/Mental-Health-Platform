import { Link } from "react-router-dom";
import { FiMapPin, FiCheckCircle } from "react-icons/fi";
import { useT } from "../i18n/context.js";
import "./card.css";

export default function MentalHealthCenterCard({ center }) {
  const t = useT();
  return (
    <article className="center-card card">
      <h2 className="card-title">
        <Link to={`/directory/${center._id}`}>{center.name}</Link>
      </h2>
      {center.verified && (
        <span className="badge badge--primary">
          <FiCheckCircle aria-hidden="true" /> {t("directory.verified")}
        </span>
      )}
      {center.location && (
        <p className="center-card-location muted small">
          <FiMapPin aria-hidden="true" /> {center.location}
        </p>
      )}
      {center.services?.length > 0 && (
        <div className="center-card-tags">
          {center.services.slice(0, 4).map((service) => (
            <span key={service} className="badge">
              {service}
            </span>
          ))}
        </div>
      )}
      {(center.modes?.length > 0 || center.slidingScale) && (
        <div className="center-card-tags">
          {center.modes?.map((mode) => (
            <span key={mode} className="badge badge--primary">
              {t(`directory.modes.${mode}`)}
            </span>
          ))}
          {center.slidingScale && <span className="badge badge--accent">{t("directory.slidingScaleShort")}</span>}
        </div>
      )}
      {center.languages?.length > 0 && (
        <p className="small muted">
          {t("directory.languages")}: {center.languages.join(", ")}
        </p>
      )}
      {center.source?.kind === "web" && center.source.url && (
        <p className="small muted">{t("directory.fromWeb", { site: new URL(center.source.url).hostname.replace(/^www\./, "") })}</p>
      )}
    </article>
  );
}
