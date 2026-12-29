import { useState } from "react";
import Field from "./Field.jsx";
import api, { errorMessage, fieldErrors } from "../api/client.js";
import { useT } from "../i18n/context.js";
import { useToast } from "../context/toast.js";

/** "Report outdated info" (with centerId) or "Suggest a center" (without). */
export default function CenterFeedbackForm({ centerId, onDone }) {
  const t = useT();
  const toast = useToast();
  const kind = centerId ? "report" : "suggestion";
  const [form, setForm] = useState({ message: "", name: "", location: "", contact: "", website: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    setErrors({});
    const body =
      kind === "report"
        ? { kind, centerId, message: form.message }
        : {
            kind,
            message: form.message,
            suggested: { name: form.name, location: form.location, contact: form.contact, website: form.website },
          };
    try {
      await api.post("/centers/feedback", body);
      toast(t("directory.feedback.thanks"));
      onDone();
    } catch (error) {
      setErrors(fieldErrors(error));
      toast.error(errorMessage(error, t("errors.generic")));
      setSending(false);
    }
  };

  return (
    <form className="form card card--muted" onSubmit={submit} noValidate>
      {kind === "suggestion" && (
        <>
          <div className="form-row">
            <Field label={t("directory.feedback.name")} name="name" value={form.name} onChange={update} error={errors["suggested.name"]} required />
            <Field label={t("directory.feedback.location")} name="location" value={form.location} onChange={update} />
          </div>
          <div className="form-row">
            <Field label={t("directory.feedback.contact")} name="contact" value={form.contact} onChange={update} />
            <Field label={t("directory.feedback.website")} name="website" type="url" placeholder="https://" value={form.website} onChange={update} error={errors["suggested.website"]} />
          </div>
        </>
      )}
      <Field
        as="textarea"
        rows={3}
        label={t(kind === "report" ? "directory.feedback.whatChanged" : "directory.feedback.why")}
        name="message"
        value={form.message}
        onChange={update}
        error={errors.message}
        required
      />
      <div className="row">
        <button type="submit" className="btn btn--small" disabled={sending}>
          {t("directory.feedback.send")}
        </button>
        <button type="button" className="btn btn--ghost btn--small" onClick={onDone}>
          {t("common.cancel")}
        </button>
      </div>
    </form>
  );
}
