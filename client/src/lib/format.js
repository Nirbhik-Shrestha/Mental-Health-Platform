export const formatDate = (value, locale, options = { dateStyle: "medium" }) =>
  new Intl.DateTimeFormat(locale, options).format(new Date(value));

export const formatDateTime = (value, locale) =>
  formatDate(value, locale, { dateStyle: "medium", timeStyle: "short" });

/** A YYYY-MM-DD calendar day, formatted without timezone shifts. */
export const formatDay = (day, locale, options = { dateStyle: "medium" }) =>
  formatDate(`${day}T12:00:00`, locale, options);

export const formatNumber = (value, locale, options) => new Intl.NumberFormat(locale, options).format(value);

/** "3 hours ago" style text. */
export function formatRelative(value, locale) {
  const seconds = Math.round((new Date(value) - Date.now()) / 1000);
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(0, "minute");
}

/** Today's date in Nepal as YYYY-MM-DD (matches the server's check-in day). */
export const todayInNepal = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());

export const initials = (name = "") => name.trim().slice(0, 2) || "?";
