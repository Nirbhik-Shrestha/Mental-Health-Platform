import { Link } from "react-router-dom";
import { useI18n } from "../i18n/context.js";
import { formatDate } from "../lib/format.js";
import "./Blog.css";

const SNIPPET_LENGTH = 220;

/** Article preview card for the blog list. */
export default function BlogCard({ blog }) {
  const { t, locale } = useI18n();
  const snippet =
    blog.content.length > SNIPPET_LENGTH ? `${blog.content.slice(0, SNIPPET_LENGTH).trimEnd()}…` : blog.content;

  return (
    <article className="blog-card card">
      <h2 className="card-title">
        <Link to={`/blogs/${blog._id}`}>{blog.title}</Link>
      </h2>
      <p className="muted small">
        {t("blogs.byline", { author: blog.author?.username ?? t("blogs.team") })} ·{" "}
        {formatDate(blog.createdAt, locale)}
      </p>
      <p>{snippet}</p>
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
  );
}
