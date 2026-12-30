import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiCheckCircle, FiExternalLink } from "react-icons/fi";
import PageLoader from "../components/PageLoader.jsx";
import CenterFeedbackForm from "../components/CenterFeedbackForm.jsx";
import api, { errorMessage } from "../api/client.js";
import { useI18n } from "../i18n/context.js";
import { formatDate } from "../lib/format.js";
import "./MentalHealthDirectory.css";

export default function CenterDetail() {
  const { id } = useParams();
  const { t, locale } = useI18n();
  const [center, setCenter] = useState(null);
  const [error, setError] = useState(null);
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    api
      .get(`/centers/${id}`)
      .then(({ data }) => setCenter(data.center))
      .catch((err) => setError(errorMessage(err, t("errors.load"))));
  }, [id, t]);

  const rows = center
    ? [
        ["location", center.location],
        ["services", center.services?.join(", ")],
        ["approaches", center.approaches],
        ["languages", center.languages?.join(", ")],
        ["fees", center.fees],
        ["modes", center.modes?.map((mode) => t(`directory.modes.${mode}`)).join(", ")],
        ["slidingScale", center.slidingScale ? t("directory.slidingScaleYes") : null],
        ["hours", center.hours],
        ["contact", center.contact],
        ["internship", center.internship ? t("directory.internshipYes") : t("directory.internshipNo")],
      ].filter(([, value]) => value)
    : [];

  return (
    <div className="page page--narrow">
      <p>
        <Link to="/directory">← {t("directory.back")}</Link>
      </p>
      {error && <p className="alert alert--error">{error}</p>}
      {!center && !error && <PageLoader />}
      {center && (
        <article className="card center-detail">
          <h1>{center.name}</h1>
          {center.verified && (
            <span className="badge badge--primary">
              <FiCheckCircle aria-hidden="true" /> {t("directory.verified")}
            </span>
          )}
          <dl>
            {rows.map(([key, value]) => (
              <div key={key} style={{ display: "contents" }}>
                <dt>{t(`directory.fields.${key}`)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {center.website && (
            <a className="btn btn--secondary" href={center.website} target="_blank" rel="noopener noreferrer">
              {t("directory.website")} <FiExternalLink aria-hidden="true" />
            </a>
          )}
          <p className="small muted" style={{ marginTop: "var(--space-5)" }}>
            {center.verified || center.source?.kind === "field-visit"
              ? t("directory.sourceFieldVisit")
              : center.source?.url && (
                  <>
                    {t("directory.sourceWeb", {
                      date: center.source.checkedAt ? formatDate(center.source.checkedAt, locale) : "—",
                    })}{" "}
                    <a href={center.source.url} target="_blank" rel="noopener noreferrer">
                      {new URL(center.source.url).hostname.replace(/^www\./, "")}
                    </a>
                  </>
                )}{" "}
            {t("directory.disclaimer")}
          </p>
          {reporting ? (
            <CenterFeedbackForm centerId={center._id} onDone={() => setReporting(false)} />
          ) : (
            <button type="button" className="btn btn--ghost btn--small" onClick={() => setReporting(true)}>
              {t("directory.feedback.report")}
            </button>
          )}
        </article>
      )}
    </div>
  );
}
