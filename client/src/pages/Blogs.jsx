import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BlogCard from "../components/Blog.jsx";
import Field from "../components/Field.jsx";
import PageLoader from "../components/PageLoader.jsx";
import api, { errorMessage } from "../api/client.js";
import { useAuth, isWriter } from "../context/auth.js";
import { useT } from "../i18n/context.js";

export default function Blogs() {
  const t = useT();
  const { user } = useAuth();
  const [blogs, setBlogs] = useState(null);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .get("/blogs")
      .then(({ data }) => setBlogs(data.blogs))
      .catch((err) => setError(errorMessage(err, t("errors.load"))));
  }, [t]);

  const query = search.trim().toLowerCase();
  const visible = (blogs ?? []).filter(
    (blog) =>
      !query ||
      blog.title.toLowerCase().includes(query) ||
      blog.content.toLowerCase().includes(query) ||
      blog.tags?.some((tag) => tag.toLowerCase().includes(query))
  );

  return (
    <div className="page page--narrow">
      <header className="page-header page-header--row">
        <div>
          <h1>{t("blogs.title")}</h1>
          <p>{t("blogs.subtitle")}</p>
        </div>
        {isWriter(user) && (
          <Link to="/manage/blogs" className="btn btn--secondary">
            {t("blogs.write")}
          </Link>
        )}
      </header>

      {error && <p className="alert alert--error">{error}</p>}
      {!blogs && !error && <PageLoader />}
      {blogs && (
        <div className="stack">
          {blogs.length > 0 && (
            <Field label={t("blogs.search")} type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          )}
          {visible.map((blog) => (
            <BlogCard key={blog._id} blog={blog} />
          ))}
          {visible.length === 0 && <p className="empty-state">{t(blogs.length ? "blogs.noMatches" : "blogs.empty")}</p>}
        </div>
      )}
    </div>
  );
}
