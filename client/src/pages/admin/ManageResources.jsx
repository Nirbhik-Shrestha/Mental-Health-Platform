import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Field from "../../components/Field.jsx";
import PageLoader from "../../components/PageLoader.jsx";
import api, { errorMessage, fieldErrors } from "../../api/client.js";
import { useT } from "../../i18n/context.js";
import { useToast } from "../../context/toast.js";
import { todayInNepal } from "../../lib/format.js";
import "./AdminDashboard.css";

const EMPTY = {
  title: "",
  publisher: "",
  authors: "",
  year: "",
  type: "factsheet",
  topics: [],
  summaryEn: "",
  summaryNe: "",
  url: "",
  languages: "English",
  openAccess: true,
  checkedAt: todayInNepal(),
};

const toForm = (resource) => ({
  ...EMPTY,
  ...resource,
  authors: resource.authors ?? "",
  year: resource.year ?? "",
  summaryEn: resource.summary.en,
  summaryNe: resource.summary.ne ?? "",
  languages: resource.languages?.join(", ") ?? "",
  checkedAt: resource.checkedAt ? resource.checkedAt.slice(0, 10) : "",
});

const toPayload = (form) => ({
  title: form.title,
  publisher: form.publisher,
  authors: form.authors,
  year: form.year === "" ? undefined : Number(form.year),
  type: form.type,
  topics: form.topics,
  summary: { en: form.summaryEn, ne: form.summaryNe },
  url: form.url,
  languages: form.languages
    .split(",")
    .map((language) => language.trim())
    .filter(Boolean),
  openAccess: form.openAccess,
  checkedAt: form.checkedAt,
});

function ResourceForm({ initial, types, topics, onSaved, onCancel }) {
  const t = useT();
  const toast = useToast();
  const [form, setForm] = useState(initial ? toForm(initial) : EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const update = (event) => {
    const { name, type, value, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const toggleTopic = (topic) =>
    setForm((current) => ({
      ...current,
      topics: current.topics.includes(topic) ? current.topics.filter((x) => x !== topic) : [...current.topics, topic],
    }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const { data } = initial
        ? await api.put(`/resources/${initial._id}`, toPayload(form))
        : await api.post("/resources", toPayload(form));
      onSaved(data.resource);
    } catch (error) {
      setErrors(fieldErrors(error));
      toast.error(errorMessage(error, t("errors.generic")));
    } finally {
      setSaving(false);
    }
  };

  const field = (name, props = {}) => (
    <Field label={t(`admin.resources.fields.${name}`)} name={name} value={form[name]} onChange={update} error={errors[name]} {...props} />
  );

  return (
    <form className="form" onSubmit={save} noValidate>
      {field("title", { required: true })}
      <div className="form-row">
        {field("publisher", { required: true })}
        {field("authors")}
      </div>
      <div className="form-row">
        {field("type", {
          as: "select",
          children: types.map((type) => (
            <option key={type} value={type}>
              {t(`resources.types.${type}`)}
            </option>
          )),
        })}
        {field("year", { type: "number" })}
        {field("checkedAt", { type: "date", hint: t("admin.resources.checkedHint") })}
      </div>
      {field("url", { type: "url", placeholder: "https://", required: true })}
      <fieldset className="checkin-tags" style={{ border: "none", margin: 0, padding: 0 }}>
        <legend className="field-label">{t("resources.topic")}</legend>
        <div className="row">
          {topics.map((topic) => (
            <button key={topic} type="button" className="chip" aria-pressed={form.topics.includes(topic)} onClick={() => toggleTopic(topic)}>
              {t(`resources.topics.${topic}`)}
            </button>
          ))}
        </div>
      </fieldset>
      {field("summaryEn", { as: "textarea", rows: 4, required: true, error: errors["summary.en"], hint: t("admin.resources.summaryHint") })}
      {field("summaryNe", { as: "textarea", rows: 4, error: errors["summary.ne"], lang: "ne" })}
      {field("languages", { hint: t("admin.centers.commaHint") })}
      <label className="checkbox">
        <input type="checkbox" name="openAccess" checked={form.openAccess} onChange={update} />
        {t("admin.resources.fields.openAccess")}
      </label>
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

function LinkCheckButton({ onDone }) {
  const t = useT();
  const toast = useToast();
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    try {
      const { data } = await api.post("/admin/link-check");
      toast(t("admin.links.result", { count: data.checked, broken: data.broken.length }));
      onDone();
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    } finally {
      setRunning(false);
    }
  };

  return (
    <button type="button" className="btn btn--secondary" onClick={run} disabled={running}>
      {running ? t("admin.links.checking") : t("admin.links.check")}
    </button>
  );
}

export default function ManageResources() {
  const t = useT();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    api
      .get("/resources")
      .then(({ data: response }) => setData(response))
      .catch((error) => {
        setData({ resources: [], types: [], topics: [] });
        toast.error(errorMessage(error, t("errors.load")));
      });
  }, [t, toast]);

  useEffect(load, [load]);

  const saved = (resource) => {
    setData((current) => ({
      ...current,
      resources: current.resources.some((r) => r._id === resource._id)
        ? current.resources.map((r) => (r._id === resource._id ? resource : r))
        : [resource, ...current.resources],
    }));
    setEditing(null);
    toast(t("admin.resources.saved"));
  };

  const remove = async (resource) => {
    if (!window.confirm(t("admin.resources.confirmDelete", { title: resource.title }))) return;
    try {
      await api.delete(`/resources/${resource._id}`);
      setData((current) => ({ ...current, resources: current.resources.filter((r) => r._id !== resource._id) }));
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    }
  };

  const formProps = { types: data?.types ?? [], topics: data?.topics ?? [], onSaved: saved, onCancel: () => setEditing(null) };

  return (
    <div className="page page--narrow">
      <Link to="/admin" className="admin-back">
        ← {t("admin.back")}
      </Link>
      <header className="page-header page-header--row">
        <div>
          <h1>{t("admin.sections.resources.title")}</h1>
          <p>{t("admin.sections.resources.body")}</p>
        </div>
        {editing === null && data && (
          <div className="row">
            <LinkCheckButton onDone={load} />
            <button type="button" className="btn" onClick={() => setEditing("new")}>
              {t("admin.resources.add")}
            </button>
          </div>
        )}
      </header>

      {editing === "new" && (
        <section className="card" style={{ marginBottom: "var(--space-4)" }}>
          <ResourceForm {...formProps} />
        </section>
      )}

      {!data ? (
        <PageLoader />
      ) : (
        <div className="editor-list">
          {data.resources.map((resource) =>
            editing?._id === resource._id ? (
              <section key={resource._id} className="card">
                <ResourceForm initial={resource} {...formProps} />
              </section>
            ) : (
              <article key={resource._id} className="card editor-item">
                <div>
                  <h2 className="card-title">
                    {resource.title}{" "}
                    {resource.linkStatus?.ok === false && <span className="badge badge--danger">{t("admin.links.broken")}</span>}
                  </h2>
                  <p className="small muted">
                    {t(`resources.types.${resource.type}`)} · {resource.publisher}
                    {resource.year && ` · ${resource.year}`}
                  </p>
                </div>
                <div className="row">
                  <button type="button" className="btn btn--secondary btn--small" onClick={() => setEditing(resource)}>
                    {t("common.edit")}
                  </button>
                  <button type="button" className="btn btn--danger btn--small" onClick={() => remove(resource)}>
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
