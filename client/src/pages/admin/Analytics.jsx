import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, Line } from "react-chartjs-2";
import PageLoader from "../../components/PageLoader.jsx";
import api, { errorMessage } from "../../api/client.js";
import { useI18n } from "../../i18n/context.js";
import { chartTheme, baseOptions } from "../../lib/charts.js";
import { MOODS, moodForScore } from "../../lib/moods.js";
import { formatDay, formatNumber } from "../../lib/format.js";
import "./AdminDashboard.css";
import "../Insights.css";

function HorizontalBars({ labels, values, label }) {
  const theme = chartTheme();
  const options = baseOptions(theme);
  options.indexAxis = "y";
  options.interaction = { mode: "nearest", axis: "y", intersect: false };
  options.scales = {
    x: { ...options.scales.y, beginAtZero: true, ticks: { ...options.scales.y.ticks, precision: 0 } },
    y: { ...options.scales.x },
  };
  return (
    <div className="chart-box chart-box--short" role="img" aria-label={label}>
      <Bar
        options={options}
        data={{
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: theme.series,
              borderRadius: { topRight: 4, bottomRight: 4 },
              borderSkipped: "start",
              maxBarThickness: 24,
            },
          ],
        }}
      />
    </div>
  );
}

export default function Analytics() {
  const { t, locale } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/admin/analytics")
      .then(({ data: response }) => setData(response))
      .catch((err) => setError(errorMessage(err, t("errors.load"))));
  }, [t]);

  if (error) return <div className="page"><p className="alert alert--error">{error}</p></div>;
  if (!data) return <PageLoader />;

  const theme = chartTheme();
  const trend = data.moods.trend;
  const dayLabels = trend.map((row) => formatDay(row.day, locale, { month: "short", day: "numeric" }));

  const averageOptions = baseOptions(theme);
  averageOptions.scales.y = { ...averageOptions.scales.y, min: 1, max: 5, ticks: { ...averageOptions.scales.y.ticks, stepSize: 1 } };
  averageOptions.plugins.tooltip.callbacks = {
    label: (item) => {
      const row = trend[item.dataIndex];
      if (row.average == null) return t("admin.analytics.withheld", { min: data.moods.minGroupSize });
      return `${moodForScore(row.average).emoji} ${formatNumber(row.average, locale)} · ${t("admin.analytics.checkIns", { count: row.checkIns })}`;
    },
  };

  const countOptions = baseOptions(theme);
  countOptions.scales.y = { ...countOptions.scales.y, beginAtZero: true, ticks: { ...countOptions.scales.y.ticks, precision: 0 } };

  const sentiments = ["positive", "neutral", "negative"];

  return (
    <div className="page">
      <Link to="/admin" className="admin-back">
        ← {t("admin.back")}
      </Link>
      <header className="page-header">
        <h1>{t("admin.sections.analytics.title")}</h1>
        <p>{t("admin.analytics.privacy", { min: data.moods.minGroupSize })}</p>
      </header>

      <div className="stack">
        <section className="stat-row" aria-label={t("admin.overview")}>
          {[
            ["users", data.users.total],
            ["newUsers", data.users.newLast30Days],
            ["active", data.users.activeLast7Days],
            ["posts", data.forum.postsLast30Days],
            ["journal", data.journal.totalEntries],
          ].map(([key, value]) => (
            <div key={key} className="card stat">
              <span className="stat-label">{t(`admin.stats.${key}`)}</span>
              <span className="stat-value">{formatNumber(value, locale)}</span>
            </div>
          ))}
        </section>

        <section className="card">
          <h2 className="card-title">{t("admin.analytics.averageTitle")}</h2>
          <div className="chart-box" role="img" aria-label={t("admin.analytics.averageTitle")}>
            <Line
              options={averageOptions}
              data={{
                labels: dayLabels,
                datasets: [
                  {
                    data: trend.map((row) => row.average),
                    borderColor: theme.series,
                    backgroundColor: theme.series,
                    borderWidth: 2,
                    pointRadius: 4,
                    pointBorderColor: theme.surface,
                    pointBorderWidth: 2,
                    spanGaps: false,
                    tension: 0.3,
                  },
                ],
              }}
            />
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">{t("admin.analytics.checkInsTitle")}</h2>
          <div className="chart-box chart-box--short" role="img" aria-label={t("admin.analytics.checkInsTitle")}>
            <Bar
              options={countOptions}
              data={{
                labels: dayLabels,
                datasets: [
                  {
                    data: trend.map((row) => row.checkIns),
                    backgroundColor: theme.series,
                    borderRadius: { topLeft: 4, topRight: 4 },
                    borderSkipped: "start",
                    maxBarThickness: 24,
                  },
                ],
              }}
            />
          </div>
        </section>

        <div className="insights-grid">
          <section className="card">
            <h2 className="card-title">{t("admin.analytics.distributionTitle")}</h2>
            <HorizontalBars
              label={t("admin.analytics.distributionTitle")}
              labels={MOODS.map((mood) => `${mood.emoji} ${t(`moods.${mood.id}`)}`)}
              values={MOODS.map((mood) => data.moods.distributionLast30Days[mood.id] ?? 0)}
            />
          </section>
          <section className="card">
            <h2 className="card-title">{t("admin.analytics.sentimentTitle")}</h2>
            <HorizontalBars
              label={t("admin.analytics.sentimentTitle")}
              labels={sentiments.map((s) => t(`admin.analytics.sentiment.${s}`))}
              values={sentiments.map((s) => data.forum.sentimentLast30Days[s] ?? 0)}
            />
          </section>
        </div>

        <section className="card">
          <details>
            <summary>
              <h2 className="card-title insights-summary-title">{t("insights.tableTitle")}</h2>
            </summary>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">{t("insights.date")}</th>
                    <th scope="col">{t("admin.analytics.checkInsColumn")}</th>
                    <th scope="col">{t("admin.analytics.averageColumn")}</th>
                  </tr>
                </thead>
                <tbody>
                  {trend.map((row) => (
                    <tr key={row.day}>
                      <td>{formatDay(row.day, locale)}</td>
                      <td>{formatNumber(row.checkIns, locale)}</td>
                      <td>{row.average == null ? "—" : formatNumber(row.average, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
      </div>
    </div>
  );
}
