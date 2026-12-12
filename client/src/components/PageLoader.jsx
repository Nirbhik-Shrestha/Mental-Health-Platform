import { useT } from "../i18n/context.js";

export default function PageLoader() {
  const t = useT();
  return (
    <div className="page-loader" role="status">
      <div className="spinner" />
      <span className="sr-only">{t("common.loading")}</span>
    </div>
  );
}
