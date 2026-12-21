import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Field from "../../components/Field.jsx";
import PageLoader from "../../components/PageLoader.jsx";
import api, { errorMessage, fieldErrors } from "../../api/client.js";
import { useT } from "../../i18n/context.js";
import { useToast } from "../../context/toast.js";
import "./AdminDashboard.css";

const EMPTY = {
  name: "",
  location: "",
  services: "",
  approaches: "",
  languages: "",
  fees: "",
  hours: "",
  contact: "",
  website: "",
  lat: "",
  lng: "",
  internship: false,
  verified: false,
  slidingScale: false,
  modes: [],
  sourceKind: "",
  sourceUrl: "",
  sourceCheckedAt: "",
};

const splitList = (text) =>
  text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const toForm = (center) => ({
  ...EMPTY,
  ...center,
  services: center.services?.join(", ") ?? "",
  languages: center.languages?.join(", ") ?? "",
  lat: center.coordinates?.lat ?? "",
  lng: center.coordinates?.lng ?? "",
  sourceKind: center.source?.kind ?? "",
  sourceUrl: center.source?.url ?? "",
  sourceCheckedAt: center.source?.checkedAt?.slice(0, 10) ?? "",
});

function toPayload(form) {
  const hasCoordinates = form.lat !== "" && form.lng !== "";
  return {
    name: form.name,
    location: form.location,
    services: splitList(form.services),
    approaches: form.approaches,
    languages: splitList(form.languages),
    fees: form.fees,
    hours: form.hours,
    contact: form.contact,
    website: form.website,
    internship: form.internship,
    verified: form.verified,
    slidingScale: form.slidingScale,
    modes: form.modes,
    coordinates: hasCoordinates ? { lat: Number(form.lat), lng: Number(form.lng) } : undefined,
    source: form.sourceKind
      ? { kind: form.sourceKind, url: form.sourceUrl, checkedAt: form.sourceCheckedAt }
      : undefined,
  };
}

function CenterForm({ initial, onSaved, onCancel }) {
  const t = useT();
  const toast = useToast();
  const [form, setForm] = useState(initial ? toForm(initial) : EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const update = (event) => {
    const { name, type, value, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const { data } = initial
        ? await api.put(`/centers/${initial._id}`, toPayload(form))
        : await api.post("/centers", toPayload(form));
      onSaved(data.center);
    } catch (error) {
      setErrors(fieldErrors(error));
      toast.error(errorMessage(error, t("errors.generic")));
    } finally {
      setSaving(false);
    }
  };

  const field = (name, props = {}) => (
    <Field label={t(`admin.centers.fields.${name}`)} name={name} value={form[name]} onChange={update} error={errors[name]} {...props} />
  );

  return (
    <form className="form" onSubmit={save} noValidate>
      <div className="form-row">
        {field("name", { required: true })}
        {field("location")}
      </div>
      {field("services", { hint: t("admin.centers.commaHint") })}
      <div className="form-row">
        {field("languages", { hint: t("admin.centers.commaHint") })}
        {field("fees")}
      </div>
      {field("approaches", { as: "textarea", rows: 2 })}
      <div className="form-row">
        {field("hours")}
        {field("contact")}
      </div>
      {field("website", { type: "url", placeholder: "https://" })}
      <div className="form-row">
        {field("lat", { type: "number", step: "any", hint: t("admin.centers.coordinatesHint"), error: errors["coordinates.lat"] })}
        {field("lng", { type: "number", step: "any", error: errors["coordinates.lng"] })}
      </div>
      <div className="form-row">
        {field("sourceKind", {
          as: "select",
          children: [
            <option key="none" value="">
              —
            </option>,
            <option key="field-visit" value="field-visit">
              {t("admin.centers.sourceKinds.field-visit")}
            </option>,
            <option key="web" value="web">
              {t("admin.centers.sourceKinds.web")}
            </option>,
          ],
        })}
        {field("sourceUrl", { type: "url", placeholder: "https://", error: errors["source.url"] })}
        {field("sourceCheckedAt", { type: "date", error: errors["source.checkedAt"] })}
      </div>
      <fieldset className="profile-fieldset">
        <legend className="field-label">{t("directory.mode")}</legend>
        <div className="row">
          {["in-person", "online", "phone"].map((mode) => (
            <button
              key={mode}
              type="button"
              className="chip"
              aria-pressed={form.modes.includes(mode)}
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  modes: current.modes.includes(mode) ? current.modes.filter((m) => m !== mode) : [...current.modes, mode],
                }))
              }
            >
              {t(`directory.modes.${mode}`)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="row">
        <label className="checkbox">
          <input type="checkbox" name="slidingScale" checked={form.slidingScale} onChange={update} />
          {t("directory.slidingScale")}
        </label>
        <label className="checkbox">
          <input type="checkbox" name="internship" checked={form.internship} onChange={update} />
          {t("admin.centers.fields.internship")}
        </label>
        <label className="checkbox">
          <input type="checkbox" name="verified" checked={form.verified} onChange={update} />
          {t("admin.centers.fields.verified")}
        </label>
      </div>
      <div className="row">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? t("common.saving") : t("common.save")}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          {t("common.cancel")}
        </button>
      </div>
    </form>
  );
}

function FeedbackQueue() {
  const t = useT();
  const toast = useToast();
  const [items, setItems] = useState(null);

  useEffect(() => {
    api
      .get("/admin/center-feedback")
      .then(({ data }) => setItems(data.items))
      .catch(() => setItems([]));
  }, []);

  if (!items || items.length === 0) return null;

  const resolve = async (id) => {
    try {
      await api.post(`/admin/center-feedback/${id}/resolve`);
      setItems((current) => current.filter((item) => item._id !== id));
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    }
  };

  return (
    <section className="card" style={{ marginBottom: "var(--space-4)" }}>
      <h2 className="card-title">{t("admin.centers.feedbackTitle", { count: items.length })}</h2>
      <div className="editor-list">
        {items.map((item) => (
          <article key={item._id} className="card card--muted editor-item">
            <div>
              <span className="badge">{t(`admin.centers.feedbackKinds.${item.kind}`)}</span>{" "}
              <strong>{item.kind === "report" ? item.center?.name : item.suggested?.name}</strong>
              {item.suggested?.location && <span className="muted"> · {item.suggested.location}</span>}
              <p className="small">{item.message}</p>
              {(item.suggested?.contact || item.suggested?.website) && (
                <p className="small muted">{[item.suggested.contact, item.suggested.website].filter(Boolean).join(" · ")}</p>
              )}
            </div>
            <button type="button" className="btn btn--secondary btn--small" onClick={() => resolve(item._id)}>
              {t("admin.centers.resolve")}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function ManageCenters() {
  const t = useT();
  const toast = useToast();
  const [centers, setCenters] = useState(null);
  const [editing, setEditing] = useState(null); // center object, "new", or null

  useEffect(() => {
    api
      .get("/centers")
      .then(({ data }) => setCenters(data.centers))
      .catch((error) => {
        setCenters([]);
        toast.error(errorMessage(error, t("errors.load")));
      });
  }, [t, toast]);

  const saved = (center) => {
    setCenters((current) =>
      current.some((c) => c._id === center._id) ? current.map((c) => (c._id === center._id ? center : c)) : [center, ...current]
    );
    setEditing(null);
    toast(t("admin.centers.saved"));
  };

  const remove = async (center) => {
    if (!window.confirm(t("admin.centers.confirmDelete", { name: center.name }))) return;
    try {
      await api.delete(`/centers/${center._id}`);
      setCenters((current) => current.filter((c) => c._id !== center._id));
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    }
  };

  return (
    <div className="page page--narrow">
      <Link to="/admin" className="admin-back">
        ← {t("admin.back")}
      </Link>
      <header className="page-header page-header--row">
        <div>
          <h1>{t("admin.sections.centers.title")}</h1>
          <p>{t("admin.sections.centers.body")}</p>
        </div>
        {editing === null && (
          <button type="button" className="btn" onClick={() => setEditing("new")}>
            {t("admin.centers.add")}
          </button>
        )}
      </header>

      <FeedbackQueue />

      {editing === "new" && (
        <section className="card" style={{ marginBottom: "var(--space-4)" }}>
          <h2 className="card-title">{t("admin.centers.add")}</h2>
          <CenterForm onSaved={saved} onCancel={() => setEditing(null)} />
        </section>
      )}

      {!centers ? (
        <PageLoader />
      ) : (
        <div className="editor-list">
          {centers.map((center) =>
            editing?._id === center._id ? (
              <section key={center._id} className="card">
                <CenterForm initial={center} onSaved={saved} onCancel={() => setEditing(null)} />
              </section>
            ) : (
              <article key={center._id} className="card editor-item">
                <div>
                  <h2 className="card-title">
                    {center.name}{" "}
                    {center.linkStatus?.ok === false && <span className="badge badge--danger">{t("admin.links.broken")}</span>}
                  </h2>
                  <p className="small muted">
                    {center.location}
                    {!center.coordinates?.lat && ` · ${t("admin.centers.noCoordinates")}`}
                  </p>
                </div>
                <div className="row">
                  <button type="button" className="btn btn--secondary btn--small" onClick={() => setEditing(center)}>
                    {t("common.edit")}
                  </button>
                  <button type="button" className="btn btn--danger btn--small" onClick={() => remove(center)}>
                    {t("common.delete")}
                  </button>
                </div>
              </article>
            )
          )}
        </div>
      )}
    </div>
  );
}
