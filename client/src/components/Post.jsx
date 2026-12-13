import { useState } from "react";
import { FiHeart, FiMessageCircle, FiFlag, FiTrash2 } from "react-icons/fi";
import Comment from "./Comment.jsx";
import api, { errorMessage } from "../api/client.js";
import { useAuth } from "../context/auth.js";
import { useI18n } from "../i18n/context.js";
import { useToast } from "../context/toast.js";
import { formatRelative, formatDateTime } from "../lib/format.js";

const REPORT_REASONS = ["harassment", "spam", "self-harm", "misinformation", "other"];

export default function Post({ post, onUpdate, onRemove, onSupport }) {
  const { user } = useAuth();
  const { t, locale } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [showComments, setShowComments] = useState(post.comments.length > 0 && post.comments.length <= 3);
  const [comment, setComment] = useState("");
  const [commentAnonymous, setCommentAnonymous] = useState(false);
  const [reporting, setReporting] = useState(false);

  const isAdmin = user?.role === "admin";
  const authorName = post.author ? `@${post.author.username}` : t("forum.anonymous");

  const run = async (action) => {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    } finally {
      setBusy(false);
    }
  };

  const toggleLike = () =>
    run(async () => {
      const { data } = await api.post(`/forum/${post._id}/like`);
      onUpdate(data.post);
    });

  const remove = () => {
    if (!window.confirm(t("forum.confirmDelete"))) return;
    run(async () => {
      await api.delete(`/forum/${post._id}`);
      onRemove(post._id);
      toast(t("forum.deleted"));
    });
  };

  const submitComment = (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    run(async () => {
      const { data } = await api.post(`/forum/${post._id}/comments`, { text: comment, anonymous: commentAnonymous });
      onUpdate(data.post);
      setComment("");
      setShowComments(true);
      if (data.support) onSupport?.(data.support);
    });
  };

  const deleteComment = (commentId) => {
    if (!window.confirm(t("forum.confirmDeleteComment"))) return;
    run(async () => {
      const { data } = await api.delete(`/forum/${post._id}/comments/${commentId}`);
      onUpdate(data.post);
    });
  };

  const report = (reason) =>
    run(async () => {
      const { data } = await api.post(`/forum/${post._id}/report`, { reason });
      onUpdate(data.post);
      setReporting(false);
      toast(t("forum.reported"));
    });

  return (
    <article className="post card">
      <header className="post-meta">
        <span className="avatar" aria-hidden="true">
          {post.author ? post.author.username.slice(0, 2) : "🌿"}
        </span>
        <div>
          <strong>{authorName}</strong> {post.isMine && <span className="badge">{t("forum.you")}</span>}
          <div className="muted small">
            <time dateTime={post.createdAt} title={formatDateTime(post.createdAt, locale)}>
              {formatRelative(post.createdAt, locale)}
            </time>
          </div>
        </div>
      </header>

      <p className="post-content">{post.content}</p>

      <div className="post-actions">
        <button
          type="button"
          className="icon-btn"
          aria-pressed={post.likedByMe}
          onClick={toggleLike}
          disabled={busy}
          aria-label={t(post.likedByMe ? "forum.unlike" : "forum.like")}
        >
          <FiHeart fill={post.likedByMe ? "currentColor" : "none"} /> {post.likeCount}
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-expanded={showComments}
          onClick={() => setShowComments((value) => !value)}
        >
          <FiMessageCircle /> {t("forum.comments", { count: post.comments.length })}
        </button>
        {!post.isMine && (
          <button
            type="button"
            className="icon-btn"
            onClick={() => setReporting((value) => !value)}
            disabled={post.reportedByMe}
            aria-expanded={reporting}
          >
            <FiFlag /> {t(post.reportedByMe ? "forum.reportedShort" : "forum.report")}
          </button>
        )}
        {(post.isMine || isAdmin) && (
          <button type="button" className="icon-btn" onClick={remove} disabled={busy} aria-label={t("forum.delete")}>
            <FiTrash2 />
          </button>
        )}
      </div>

      {reporting && (
        <div className="report-box card card--muted">
          <p className="small">{t("forum.reportPrompt")}</p>
          <div className="row">
            {REPORT_REASONS.map((reason) => (
              <button key={reason} type="button" className="chip" onClick={() => report(reason)} disabled={busy}>
                {t(`forum.reasons.${reason}`)}
              </button>
            ))}
          </div>
        </div>
      )}

      {showComments && (
        <div className="post-comments">
          {post.comments.length > 0 && (
            <ul className="comment-list">
              {post.comments.map((c) => (
                <Comment
                  key={c._id}
                  comment={c}
                  disabled={busy}
                  onDelete={c.isMine || isAdmin ? deleteComment : undefined}
                />
              ))}
            </ul>
          )}
          <form className="comment-form" onSubmit={submitComment}>
            <label className="sr-only" htmlFor={`comment-${post._id}`}>
              {t("forum.addComment")}
            </label>
            <input
              id={`comment-${post._id}`}
              className="input"
              value={comment}
              maxLength={1000}
              onChange={(event) => setComment(event.target.value)}
              placeholder={t("forum.addComment")}
            />
            <label className="checkbox small">
              <input
                type="checkbox"
                checked={commentAnonymous}
                onChange={(event) => setCommentAnonymous(event.target.checked)}
              />
              {t("forum.anonymousShort")}
            </label>
            <button type="submit" className="btn btn--small" disabled={busy || !comment.trim()}>
              {t("forum.reply")}
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
