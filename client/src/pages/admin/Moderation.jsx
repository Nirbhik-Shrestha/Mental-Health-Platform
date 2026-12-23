import { useEffect, useState } from "react";
import Field from "../../components/Field.jsx";
import { Link } from "react-router-dom";
import PageLoader from "../../components/PageLoader.jsx";
import api, { errorMessage } from "../../api/client.js";
import { useI18n } from "../../i18n/context.js";
import { useToast } from "../../context/toast.js";
import { formatDateTime } from "../../lib/format.js";
import "./AdminDashboard.css";

function ReachOut({ post, onDone }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);

  if (post.followUp?.contactedAt) {
    return (
      <p className="small badge badge--primary">
        {t("admin.moderation.contacted", {
          name: post.followUp.contactedBy?.username ?? "?",
          date: formatDateTime(post.followUp.contactedAt, locale),
        })}
      </p>
    );
  }

  const send = async (event) => {
    event.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post(`/admin/moderation/${post._id}/reach-out`, { note: note || undefined });
      onDone(data.followUp);
      toast(t("admin.moderation.reachOutSent"));
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
      setSending(false);
    }
  };

  if (!open) {
    return (
      <button type="button" className="btn btn--small" onClick={() => setOpen(true)}>
        {t("admin.moderation.reachOut")}
      </button>
    );
  }
  return (
    <form className="form card card--muted" onSubmit={send}>
      <p className="small">{t("admin.moderation.reachOutIntro")}</p>
      <Field
        as="textarea"
        rows={3}
        maxLength={1000}
        label={t("admin.moderation.reachOutNote")}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <div className="row">
        <button type="submit" className="btn btn--small" disabled={sending}>
          {t("admin.moderation.reachOutSend")}
        </button>
        <button type="button" className="btn btn--ghost btn--small" onClick={() => setOpen(false)}>
          {t("common.cancel")}
        </button>
      </div>
    </form>
  );
}

export default function Moderation() {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    api
      .get("/admin/moderation")
      .then(({ data }) => setPosts(data.posts))
      .catch((error) => {
        setPosts([]);
        toast.error(errorMessage(error, t("errors.load")));
      });
  }, [t, toast]);

  const act = async (post, action) => {
    try {
      await api.patch(`/admin/moderation/${post._id}`, { action });
      setPosts((current) => current.filter((p) => p._id !== post._id));
      toast(t(`admin.moderation.done.${action}`));
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    }
  };

  return (
    <div className="page page--narrow">
      <Link to="/admin" className="admin-back">
        ← {t("admin.back")}
      </Link>
      <header className="page-header">
        <h1>{t("admin.sections.moderation.title")}</h1>
        <p>{t("admin.moderation.intro")}</p>
      </header>

      {!posts ? (
        <PageLoader />
      ) : posts.length === 0 ? (
        <p className="empty-state">{t("admin.moderation.empty")}</p>
      ) : (
        <div className="stack">
          {posts.map((post) => (
            <article key={post._id} className="card moderation-item">
              <div className="row">
                {post.riskFlag && <span className="badge badge--danger">{t("admin.moderation.risk")}</span>}
                {post.reports.length > 0 && (
                  <span className="badge badge--accent">{t("admin.moderation.reports", { count: post.reports.length })}</span>
                )}
                {post.status === "hidden" && <span className="badge">{t("admin.moderation.hidden")}</span>}
              </div>
              <p className="small muted">
                {post.author ? `@${post.author.username}` : t("forum.deletedUser")}
                {post.anonymous && ` (${t("admin.moderation.postedAnonymously")})`} · {formatDateTime(post.createdAt, locale)}
              </p>
              <blockquote>{post.content}</blockquote>
              {post.riskFlag && <p className="alert alert--error small">{t("admin.moderation.riskGuidance")}</p>}
              <ReachOut
                post={post}
                onDone={(followUp) => setPosts((current) => current.map((p) => (p._id === post._id ? { ...p, followUp } : p)))}
              />
              {post.reports.length > 0 && (
                <details>
                  <summary className="small">{t("admin.moderation.reportDetails")}</summary>
                  <ul className="small">
                    {post.reports.map((report) => (
                      <li key={`${report.user?._id}-${report.createdAt}`}>
                        {t(`forum.reasons.${report.reason}`)} — @{report.user?.username ?? "?"}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              {post.comments.length > 0 && (
                <details>
                  <summary className="small">{t("forum.comments", { count: post.comments.length })}</summary>
                  <ul className="small">
                    {post.comments.map((comment) => (
                      <li key={comment._id}>
                        <strong>@{comment.user?.username ?? "?"}</strong>: {comment.text}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              <div className="row">
                {post.status === "hidden" ? (
                  <button type="button" className="btn btn--secondary btn--small" onClick={() => act(post, "restore")}>
                    {t("admin.moderation.restore")}
                  </button>
                ) : (
                  <button type="button" className="btn btn--danger btn--small" onClick={() => act(post, "hide")}>
                    {t("admin.moderation.hide")}
                  </button>
                )}
                <button type="button" className="btn btn--ghost btn--small" onClick={() => act(post, "dismiss")}>
                  {t("admin.moderation.dismiss")}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
