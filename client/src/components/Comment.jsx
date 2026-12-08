import { FiTrash2 } from "react-icons/fi";
import { useI18n } from "../i18n/context.js";
import { formatRelative } from "../lib/format.js";

export default function Comment({ comment, onDelete, disabled }) {
  const { t, locale } = useI18n();
  const name = comment.author ? `@${comment.author.username}` : t("forum.anonymous");

  return (
    <li className="comment">
      <div className="comment-meta">
        <strong>{name}</strong>
        {comment.isMine && <span className="badge">{t("forum.you")}</span>}
        <time className="muted small" dateTime={comment.createdAt}>
          {formatRelative(comment.createdAt, locale)}
        </time>
        {onDelete && (
          <button
            type="button"
            className="icon-btn"
            onClick={() => onDelete(comment._id)}
            disabled={disabled}
            aria-label={t("forum.deleteComment")}
          >
            <FiTrash2 />
          </button>
        )}
      </div>
      <p className="comment-text">{comment.text}</p>
    </li>
  );
}
