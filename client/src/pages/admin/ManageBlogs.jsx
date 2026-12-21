import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Field from "../../components/Field.jsx";
import PageLoader from "../../components/PageLoader.jsx";
import api, { errorMessage, fieldErrors } from "../../api/client.js";
import { useAuth } from "../../context/auth.js";
import { useI18n } from "../../i18n/context.js";
import { useToast } from "../../context/toast.js";
import { formatDate } from "../../lib/format.js";
import "./AdminDashboard.css";

const EMPTY = { title: "", content: "", tags: "", published: true };

function BlogForm({ initial, onSaved, onCancel }) {
  const { t } = useI18n();
  const toast = useToast();
  const [form, setForm] = useState(initial ? { ...initial, tags: initial.tags?.join(", ") ?? "" } : EMPTY);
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
    const payload = {
      title: form.title,
      content: form.content,
      published: form.published,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };
    try {
      const { data } = initial ? await api.put(`/blogs/${initial._id}`, payload) : await api.post("/blogs", payload);
      onSaved(data.blog);
    } catch (error) {
      setErrors(fieldErrors(error));
      toast.error(errorMessage(error, t("errors.generic")));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={save} noValidate>
      <Field label={t("manageBlogs.titleField")} name="title" value={form.title} onChange={update} error={errors.title} required />
      <Field
        as="textarea"
        label={t("manageBlogs.content")}
        name="content"
        rows={12}
        value={form.content}
        onChange={update}
        error={errors.content}
        required
      />
      <Field label={t("manageBlogs.tags")} name="tags" value={form.tags} onChange={update} hint={t("admin.centers.commaHint")} />
      <label className="checkbox">
        <input type="checkbox" name="published" checked={form.published} onChange={update} />
        {t("manageBlogs.published")}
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

/** Article editor for admins (all articles) and counselors (their own). */
export default function ManageBlogs() {
  const { user } = useAuth();
  const { t, locale } = useI18n();
  const toast = useToast();
  const [blogs, setBlogs] = useState(null);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    api
      .get("/blogs/manage")
      .then(({ data }) => setBlogs(data.blogs))
      .catch((error) => {
        setBlogs([]);
        toast.error(errorMessage(error, t("errors.load")));
      });
  }, [t, toast]);

  const saved = (blog) => {
    setBlogs((current) =>
      current.some((b) => b._id === blog._id) ? current.map((b) => (b._id === blog._id ? blog : b)) : [blog, ...current]
    );
    setEditing(null);
    toast(t("manageBlogs.saved"));
  };

  const remove = async (blog) => {
    if (!window.confirm(t("manageBlogs.confirmDelete", { title: blog.title }))) return;
    try {
      await api.delete(`/blogs/${blog._id}`);
      setBlogs((current) => current.filter((b) => b._id !== blog._id));
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    }
  };

  return (
    <div className="page page--narrow">
      {user.role === "admin" && (
        <Link to="/admin" className="admin-back">
          ← {t("admin.back")}
        </Link>
      )}
      <header className="page-header page-header--row">
        <div>
          <h1>{t("manageBlogs.title")}</h1>
          <p>{t(user.role === "admin" ? "manageBlogs.adminIntro" : "manageBlogs.counselorIntro")}</p>
        </div>
        {editing === null && (
          <button type="button" className="btn" onClick={() => setEditing("new")}>
            {t("manageBlogs.new")}
          </button>
        )}
      </header>

      {editing === "new" && (
        <section className="card" style={{ marginBottom: "var(--space-4)" }}>
          <BlogForm onSaved={saved} onCancel={() => setEditing(null)} />
        </section>
      )}

      {!blogs ? (
        <PageLoader />
      ) : blogs.length === 0 && editing !== "new" ? (
        <p className="empty-state">{t("manageBlogs.empty")}</p>
      ) : (
        <div className="editor-list">
          {blogs.map((blog) =>
            editing?._id === blog._id ? (
              <section key={blog._id} className="card">
                <BlogForm initial={blog} onSaved={saved} onCancel={() => setEditing(null)} />
              </section>
            ) : (
              <article key={blog._id} className="card editor-item">
                <div>
                  <h2 className="card-title">
                    {blog.published ? <Link to={`/blogs/${blog._id}`}>{blog.title}</Link> : blog.title}
                  </h2>
                  <p className="small muted">
                    {blog.published ? t("manageBlogs.publishedBadge") : t("manageBlogs.draft")} · @
                    {blog.author?.username ?? "—"} · {formatDate(blog.updatedAt, locale)}
                  </p>
                </div>
                <div className="row">
                  <button type="button" className="btn btn--secondary btn--small" onClick={() => setEditing(blog)}>
                    {t("common.edit")}
                  </button>
                  <button type="button" className="btn btn--danger btn--small" onClick={() => remove(blog)}>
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
