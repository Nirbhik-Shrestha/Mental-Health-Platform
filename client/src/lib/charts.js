import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";

ChartJS.register(BarElement, CategoryScale, Filler, LinearScale, LineElement, PointElement, Tooltip);

/** Reads design tokens so charts follow light/dark mode. */
export function chartTheme() {
  const styles = getComputedStyle(document.documentElement);
  const token = (name) => styles.getPropertyValue(name).trim();
  return {
    series: token("--chart-series"),
    grid: token("--chart-grid"),
    text: token("--color-text-muted"),
    surface: token("--color-surface"),
    font: token("--font"),
  };
}

/** Shared options: hairline solid grid, recessive axes, crosshair-style tooltips. */
export function baseOptions(theme) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: { displayColors: false, padding: 10 },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: theme.grid },
        ticks: { color: theme.text, font: { family: theme.font }, maxRotation: 0, autoSkipPadding: 12 },
      },
      y: {
        grid: { color: theme.grid, lineWidth: 1 },
        border: { display: false },
        ticks: { color: theme.text, font: { family: theme.font } },
      },
    },
  };
}
