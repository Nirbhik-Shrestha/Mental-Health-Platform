import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Line, Bar } from "react-chartjs-2";
import PageLoader from "../components/PageLoader.jsx";
import SupportCard from "../components/SupportCard.jsx";
import api, { errorMessage } from "../api/client.js";
import { useI18n } from "../i18n/context.js";
import { MOODS, MOOD_BY_ID, moodForScore } from "../lib/moods.js";
import { chartTheme, baseOptions } from "../lib/charts.js";
import { formatDay, formatNumber } from "../lib/format.js";
import "./Insights.css";

const RANGES = [7, 30, 90, 365];
const CALENDAR_MAX_DAYS = 90;

function addDays(day, n) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
}

function daysBetween(from, to) {
  const days = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return days;
}

function StatTile({ label, value, hint }) {
  return (
    <div className="card stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {hint && <span className="small muted">{hint}</span>}
    </div>
  );
}

function TrendChart({ data, locale, t }) {
  const theme = chartTheme();
  const byDay = new Map(data.trend.map((point) => [point.day, point]));
  const days = daysBetween(data.range.from, data.range.to);
  const scoreLabel = (score) => {
    const moods = MOODS.filter((mood) => mood.score === score);
    return moods.map((mood) => `${mood.emoji} ${t(`moods.${mood.id}`)}`).join(" / ");
  };

  const chartData = {
    labels: days.map((day) => formatDay(day, locale, { month: "short", day: "numeric" })),
    datasets: [
      {
        data: days.map((day) => byDay.get(day)?.score ?? null),
        borderColor: theme.series,
        backgroundColor: theme.series,
        borderWidth: 2,
        pointRadius: days.length > 120 ? 2 : 4,
        pointHoverRadius: 6,
        pointBorderColor: theme.surface,
        pointBorderWidth: 2,
        spanGaps: false,
        tension: 0.3,
      },
    ],
  };

  const options = baseOptions(theme);
  options.scales.y = {
    ...options.scales.y,
    min: 0.5,
    max: 5.5,
    ticks: { ...options.scales.y.ticks, stepSize: 1, callback: (value) => (Number.isInteger(value) ? MOODS.find((m) => m.score === value)?.emoji : "") },
  };
  options.plugins.tooltip.callbacks = {
    title: (items) => formatDay(days[items[0].dataIndex], locale, { dateStyle: "medium" }),
    label: (item) => {
      const point = byDay.get(days[item.dataIndex]);
      return point ? `${MOOD_BY_ID[point.mood].emoji} ${t(`moods.${point.mood}`)}` : t("insights.noCheckIn");
    },
  };

  return (
    <div className="chart-box" role="img" aria-label={t("insights.trendAria", { count: data.checkIns })}>
      <Line data={chartData} options={options} />
      <p className="sr-only">{[5, 3, 1].map(scoreLabel).join(", ")}</p>
    </div>
  );
}

function DistributionChart({ data, t }) {
  const theme = chartTheme();
  const chartData = {
    labels: MOODS.map((mood) => `${mood.emoji} ${t(`moods.${mood.id}`)}`),
    datasets: [
      {
        data: MOODS.map((mood) => data.distribution[mood.id] ?? 0),
        backgroundColor: theme.series,
        borderRadius: { topRight: 4, bottomRight: 4 },
        borderSkipped: "start",
        maxBarThickness: 24,
      },
    ],
  };
  const options = baseOptions(theme);
  options.indexAxis = "y";
  options.interaction = { mode: "nearest", axis: "y", intersect: false };
  options.scales = {
    x: { ...options.scales.y, beginAtZero: true, ticks: { ...options.scales.y.ticks, precision: 0 } },
    y: { ...options.scales.x, grid: { display: false } },
  };
  options.plugins.tooltip.callbacks = { label: (item) => t("insights.days", { count: item.raw }) };

  return (
    <div className="chart-box chart-box--short" role="img" aria-label={t("insights.distributionTitle")}>
      <Bar data={chartData} options={options} />
    </div>
  );
}

function MoodCalendar({ data, locale, t }) {
  const byDay = new Map(data.trend.map((point) => [point.day, point]));
  const days = daysBetween(data.range.from, data.range.to);
  // Pad the first week so columns line up with weekdays (Sunday first, as on Nepali calendars).
  const firstWeekday = new Date(`${days[0]}T12:00:00Z`).getUTCDay();

  return (
    <div className="mood-calendar" role="list" aria-label={t("insights.calendarTitle")}>
      {Array.from({ length: firstWeekday }, (_, i) => (
        <span key={`pad-${i}`} className="mood-cell mood-cell--pad" aria-hidden="true" />
      ))}
      {days.map((day) => {
        const point = byDay.get(day);
        const mood = point && MOOD_BY_ID[point.mood];
        const label = `${formatDay(day, locale)}: ${mood ? t(`moods.${mood.id}`) : t("insights.noCheckIn")}`;
        return (
          <span
            key={day}
            role="listitem"
            className={`mood-cell ${mood ? "" : "mood-cell--empty"}`}
            style={mood ? { "--cell-color": mood.color } : undefined}
            title={label}
            aria-label={label}
          >
            {mood ? mood.emoji : ""}
          </span>
        );
      })}
    </div>
  );
}

export default function Insights() {
  const { t, locale } = useI18n();
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.get("/mood/insights", { params: { days } }), api.get("/mood/history", { params: { days } })])
      .then(([insightsRes, historyRes]) => {
        if (cancelled) return;
        setData(insightsRes.data);
        setHistory(historyRes.data.entries);
        setError(null);
      })
      .catch((err) => !cancelled && setError(errorMessage(err, t("errors.load"))));
    return () => {
      cancelled = true;
    };
  }, [days, t]);

  const averageMood = useMemo(() => (data?.average ? moodForScore(data.average) : null), [data]);

  if (error) return <div className="page"><p className="alert alert--error">{error}</p></div>;
  if (!data) return <PageLoader />;

  return (
    <div className="page insights">
      <header className="page-header page-header--row">
        <div>
          <h1>{t("insights.title")}</h1>
          <p>{t("insights.subtitle")}</p>
        </div>
        <div className="tabs" role="group" aria-label={t("insights.rangeLabel")}>
          {RANGES.map((range) => (
            <button key={range} type="button" className="chip" aria-pressed={days === range} onClick={() => setDays(range)}>
              {t("insights.range", { count: range })}
            </button>
          ))}
        </div>
      </header>

      <div className="stack">
        {data.support.needsSupport && <SupportCard reasons={data.support.reasons} />}

        <section className="stat-row" aria-label={t("insights.summary")}>
          <StatTile label={t("insights.currentStreak")} value={`🔥 ${formatNumber(data.streak, locale)}`} />
          <StatTile label={t("insights.longestStreak")} value={formatNumber(data.longestStreak, locale)} />
          <StatTile
            label={t("insights.checkIns")}
            value={formatNumber(data.checkIns, locale)}
            hint={t("insights.ofDays", { count: data.range.days })}
          />
          <StatTile
            label={t("insights.average")}
            value={averageMood ? `${averageMood.emoji} ${formatNumber(data.average, locale)}` : "—"}
            hint={averageMood ? t(`moods.${averageMood.id}`) : t("insights.noData")}
          />
        </section>

        {data.checkIns === 0 ? (
          <div className="card empty-state">
            <p>{t("insights.empty")}</p>
            <Link to="/" className="btn">
              {t("insights.checkInNow")}
            </Link>
          </div>
        ) : (
          <>
            <section className="card">
              <h2 className="card-title">{t("insights.trendTitle")}</h2>
              <TrendChart data={data} locale={locale} t={t} />
            </section>

            <div className="insights-grid">
              {data.range.days <= CALENDAR_MAX_DAYS && (
                <section className="card">
                  <h2 className="card-title">{t("insights.calendarTitle")}</h2>
                  <MoodCalendar data={data} locale={locale} t={t} />
                  <p className="small muted">{t("insights.calendarHint")}</p>
                </section>
              )}
              <section className="card">
                <h2 className="card-title">{t("insights.distributionTitle")}</h2>
                <DistributionChart data={data} t={t} />
              </section>
            </div>

            {data.tags.length > 0 && (
              <section className="card">
                <h2 className="card-title">{t("insights.tagsTitle")}</h2>
                <p className="small muted">{t("insights.tagsHint")}</p>
                <ul className="tag-impact">
                  {data.tags.map(({ tag, count, average }) => (
                    <li key={tag}>
                      <span className="tag-impact-name">{t(`tags.${tag}`)}</span>
                      <span className="tag-impact-track" aria-hidden="true">
                        <span className="tag-impact-bar" style={{ width: `${(average / 5) * 100}%` }} />
                      </span>
                      <span className="tag-impact-value">
                        {moodForScore(average).emoji} {formatNumber(average, locale)}{" "}
                        <span className="muted small">({t("insights.days", { count })})</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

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
                        <th scope="col">{t("insights.mood")}</th>
                        <th scope="col">{t("insights.tags")}</th>
                        <th scope="col">{t("insights.note")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((entry) => (
                        <tr key={entry._id}>
                          <td>{formatDay(entry.day, locale)}</td>
                          <td>
                            {MOOD_BY_ID[entry.mood].emoji} {t(`moods.${entry.mood}`)}
                          </td>
                          <td>{entry.tags.map((tag) => t(`tags.${tag}`)).join(", ")}</td>
                          <td className="insights-note">{entry.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
