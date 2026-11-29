import { Link } from "@tanstack/react-router";
import { Eye, Gem, MessageCircle, MoreVertical } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { Avatar } from "@/components/shell";
import { countView, toggleGem, type Post } from "@/lib/posts";

function withTags(text: string) {
  return text.split(/(#[\p{L}\p{N}_]+)/u).map((part, i) =>
    part.startsWith("#") ? (
      <span key={i} className="text-accent">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function when(post: Post) {
  const date = post.createdAt?.toDate?.();
  if (!date) return "à l'instant";
  return new Intl.DateTimeFormat("fr", {
    hour: "2-digit",
    minute: "2-digit",
    day: "numeric",
    month: "short",
  }).format(date);
}

export function PostCard({
  post,
  uid,
  linkComments = true,
}: {
  post: Post;
  uid: string | null;
  linkComments?: boolean;
}) {
  const [pending, setPending] = useState(false);
  const [gemError, setGemError] = useState("");

  useEffect(() => {
    countView(post.id, uid, post.authorId).catch(() => {});
  }, [post.id, uid, post.authorId]);

  const liked = uid ? post.gemBy.includes(uid) : false;

  async function gem() {
    if (!uid || pending) return;
    setPending(true);
    setGemError("");
    try {
      await toggleGem(post, uid);
    } catch {
      setGemError("La gemme n'a pas pu être enregistrée.");
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="motion-card rounded-2xl border border-line bg-surface p-5">
      <div className="mb-3 flex items-center gap-3">
        <Avatar name={post.authorName || "Auteur"} />
        <p className="min-w-0 flex-1 truncate text-sm">
          <Link to="/user/$uid" params={{ uid: post.authorId }} className="font-semibold hover:text-accent">
            {post.authorName || "Auteur"}
          </Link>
          <span className="text-muted"> - {when(post)}</span>
        </p>
        <MoreVertical className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
      </div>
      <p className="whitespace-pre-wrap text-lg leading-relaxed">{withTags(post.text)}</p>
      <div className="mt-4 flex items-center gap-6 border-t border-line pt-3 text-sm">
        <button
          type="button"
          disabled={!uid || pending}
          onClick={gem}
          aria-pressed={liked}
          className={`motion-press inline-flex min-h-11 items-center gap-2 text-accent ${liked ? "gem-live font-semibold text-teal" : ""} disabled:opacity-50`}
        >
          <Gem className="h-5 w-5" fill={liked ? "currentColor" : "none"} />
          {post.gems > 0 ? post.gems : "Gemme"}
        </button>
        {linkComments ? (
          <Link to="/post/$postId" params={{ postId: post.id }} className="inline-flex min-h-11 items-center gap-2 text-muted">
            <MessageCircle className="h-5 w-5" />
            Commenter
          </Link>
        ) : (
          <span className="inline-flex min-h-11 items-center gap-2 text-muted">
            <MessageCircle className="h-5 w-5" />
            Commenter
          </span>
        )}
        <span className="ms-auto inline-flex items-center gap-2 text-muted">
          <Eye className="h-5 w-5" />
          {post.views}
        </span>
      </div>
      {gemError ? <p className="mt-2 text-sm text-accent">{gemError}</p> : null}
      {!uid ? <p className="mt-2 text-xs text-muted">Connectez-vous pour gemmer.</p> : null}
    </article>
  );
}
