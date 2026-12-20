import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageLoader from "../components/PageLoader.jsx";
import api, { errorMessage } from "../api/client.js";
import { useI18n } from "../i18n/context.js";
import { formatDate } from "../lib/format.js";
import "../components/Blog.css";

export default function BlogDetail() {
  const { id } = useParams();
  const { t, locale } = useI18n();
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get(`/blogs/${id}`)
      .then(({ data }) => setBlog(data.blog))
      .catch((err) => setError(errorMessage(err, t("errors.load"))));
  }, [id, t]);

  return (
    <div className="page page--narrow">
      <p>
        <Link to="/blogs">← {t("blogs.back")}</Link>
      </p>
      {error && <p className="alert alert--error">{error}</p>}
      {!blog && !error && <PageLoader />}
      {blog && (
        <article className="card">
          <h1>{blog.title}</h1>
          <p className="muted small">
            {t("blogs.byline", { author: blog.author?.username ?? t("blogs.team") })}
            {blog.author?.role === "counselor" && ` · ${t("blogs.counselor")}`} · {formatDate(blog.createdAt, locale)}
          </p>
          <div className="blog-article">{blog.content}</div>
          {blog.tags?.length > 0 && (
            <div className="row">
              {blog.tags.map((tag) => (
                <span key={tag} className="badge">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </article>
      )}
    </div>
  );
}
