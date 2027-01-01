import { useT } from "../i18n/context.js";
import "./FAQ.css";

export default function FAQ() {
  const t = useT();
  const items = t("faq.items");

  return (
    <div className="page page--narrow faq">
      <header className="page-header">
        <h1>{t("faq.title")}</h1>
      </header>
      <div className="faq-list">
        {Array.isArray(items) &&
          items.map(({ q, a }) => (
            <details key={q} className="faq-item card">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
      </div>
    </div>
  );
}
