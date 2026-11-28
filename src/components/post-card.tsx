import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { countView, toggleGem, type Post } from "@/lib/posts";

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
    if (!uid || uid === post.authorId) return;
    countView(post.id).catch(() => {});
  }, [post.id, post.authorId, uid]);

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
    <article className="rounded-card border border-line bg-surface p-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="min-w-0 truncate font-medium">{post.authorName || "Auteur"}</p>
        <time className="shrink-0 text-xs text-muted">{when(post)}</time>
      </div>
      <p className="whitespace-pre-wrap text-lg leading-relaxed">{post.text}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          disabled={!uid || pending}
          onClick={gem}
          className={`min-h-11 rounded-full border px-4 ${liked ? "border-accent bg-accent text-accent-ink" : "border-line text-muted"} disabled:opacity-50`}
        >
          {liked ? "Gemmé" : "Gemme"} {post.gems}
        </button>
        {linkComments ? (
          <Link
            to="/post/$postId"
            params={{ postId: post.id }}
            className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-muted"
          >
            Commentaires {post.comments}
          </Link>
        ) : (
          <span className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-muted">
            Commentaires {post.comments}
          </span>
        )}
        <span className="ms-auto text-muted">{post.views} vues</span>
      </div>
      {gemError ? <p className="mt-2 text-sm text-accent">{gemError}</p> : null}
      {!uid ? <p className="mt-2 text-xs text-muted">Connectez-vous pour gemmer.</p> : null}
    </article>
  );
}
