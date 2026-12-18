import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageLoader from "../../components/PageLoader.jsx";
import api, { errorMessage } from "../../api/client.js";
import { useI18n } from "../../i18n/context.js";
import { formatDateTime } from "../../lib/format.js";
import "./AdminDashboard.css";

const describe = (details) =>
  details ? Object.entries(details).map(([key, value]) => `${key}: ${value}`).join(", ") : "";

export default function AuditLog() {
  const { t, locale } = useI18n();
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/admin/audit")
      .then(({ data }) => setEntries(data.entries))
      .catch((err) => setError(errorMessage(err, t("errors.load"))));
  }, [t]);

  return (
    <div className="page">
      <Link to="/admin" className="admin-back">
        ← {t("admin.back")}
      </Link>
      <header className="page-header">
        <h1>{t("admin.sections.audit.title")}</h1>
        <p>{t("admin.sections.audit.body")}</p>
      </header>
      {error && <p className="alert alert--error">{error}</p>}
      {!entries && !error && <PageLoader />}
      {entries &&
        (entries.length === 0 ? (
          <p className="empty-state">{t("admin.audit.empty")}</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">{t("admin.audit.when")}</th>
                  <th scope="col">{t("admin.audit.who")}</th>
                  <th scope="col">{t("admin.audit.action")}</th>
                  <th scope="col">{t("admin.audit.details")}</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry._id}>
                    <td>{formatDateTime(entry.createdAt, locale)}</td>
                    <td>@{entry.actorName ?? "?"}</td>
                    <td>
                      <code>{entry.action}</code>
                    </td>
                    <td className="insights-note">{describe(entry.details)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </div>
  );
}
