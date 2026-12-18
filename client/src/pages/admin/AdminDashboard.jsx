import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api/client.js";
import { useAuth } from "../../context/auth.js";
import { useI18n } from "../../i18n/context.js";
import { formatNumber } from "../../lib/format.js";
import "./AdminDashboard.css";

const SECTIONS = [
  { to: "/admin/moderation", key: "moderation", icon: "🛡️" },
  { to: "/admin/users", key: "users", icon: "👥" },
  { to: "/admin/analytics", key: "analytics", icon: "📊" },
  { to: "/admin/centers", key: "centers", icon: "🏥" },
  { to: "/admin/resources", key: "resources", icon: "📚" },
  { to: "/admin/audit", key: "audit", icon: "🧾" },
  { to: "/manage/blogs", key: "blogs", icon: "📝" },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { t, locale } = useI18n();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/admin/analytics")
      .then(({ data }) => setStats(data))
      .catch((err) => setError(errorMessage(err, t("errors.load"))));
  }, [t]);

  return (
    <div className="page">
      <header className="page-header">
        <h1>{t("admin.title")}</h1>
        <p>{t("admin.welcome", { name: user.username })}</p>
      </header>

      {!user.twoFactorEnabled && (
        <p className="alert alert--warning">
          {t("admin.twoFactorNudge")} <Link to="/profile">{t("admin.twoFactorNudgeLink")}</Link>
        </p>
      )}
      {error && <p className="alert alert--error">{error}</p>}

      {stats && (
        <section className="stat-row admin-stats" aria-label={t("admin.overview")}>
          <div className="card stat">
            <span className="stat-label">{t("admin.stats.users")}</span>
            <span className="stat-value">{formatNumber(stats.users.total, locale)}</span>
          </div>
          <div className="card stat">
            <span className="stat-label">{t("admin.stats.active")}</span>
            <span className="stat-value">{formatNumber(stats.users.activeLast7Days, locale)}</span>
          </div>
          <div className="card stat">
            <span className="stat-label">{t("admin.stats.posts")}</span>
            <span className="stat-value">{formatNumber(stats.forum.postsLast30Days, locale)}</span>
          </div>
          <Link to="/admin/moderation" className={`card stat stat--link ${stats.forum.pendingReview ? "stat--alert" : ""}`}>
            <span className="stat-label">{t("admin.stats.pending")}</span>
            <span className="stat-value">{formatNumber(stats.forum.pendingReview, locale)}</span>
          </Link>
        </section>
      )}

      <div className="grid">
        {SECTIONS.map(({ to, key, icon }) => (
          <Link key={to} to={to} className="card admin-card">
            <span className="admin-card-icon" aria-hidden="true">
              {icon}
            </span>
            <h2 className="card-title">{t(`admin.sections.${key}.title`)}</h2>
            <p className="muted">{t(`admin.sections.${key}.body`)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
