import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PostCard } from "@/components/post-card";
import { Shell } from "@/components/shell";
import { explain } from "@/lib/errors";
import { addComment, watchComments, watchPost, type Comment, type Post } from "@/lib/posts";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/post/$postId")({
  component: PostPage,
});

function PostPage() {
  const { postId } = Route.useParams();
  const { user } = useSession();
  const [post, setPost] = useState<Post | null | undefined>(undefined);
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => watchPost(postId, setPost, (message) => setError(explain({ message }, "Message introuvable."))), [postId]);
  useEffect(
    () => watchComments(postId, setComments, (message) => setError(explain({ message }, "Commentaires indisponibles."))),
    [postId],
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || busy || !text.trim() || !post) return;
    setBusy(true);
    setError("");
    try {
      await addComment(postId, text, user.uid, user.displayName || "Auteur", post.authorId);
      setText("");
    } catch (err) {
      setError(explain(err, "Commentaire impossible"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <Link to="/" className="mb-4 inline-flex min-h-11 items-center text-sm text-muted">
        Retour
      </Link>
      {post === undefined ? <p className="text-muted">Chargement…</p> : null}
      {post === null ? <p>Ce message n'existe pas.</p> : null}
      {post ? <PostCard post={post} uid={user?.uid ?? null} linkComments={false} /> : null}
      <h2 className="mb-3 mt-8 text-sm text-muted">Commentaires</h2>
      <div className="flex flex-col gap-2">
        {comments.map((c) => (
          <div key={c.id} className="rounded-2xl border border-line bg-surface px-4 py-3">
            <p className="text-sm font-medium">
              <Link to="/user/$uid" params={{ uid: c.authorId }} className="hover:text-accent">
                {c.authorName || "Auteur"}
              </Link>
            </p>
            <p className="mt-1 whitespace-pre-wrap">{c.text}</p>
          </div>
        ))}
        {post && comments.length === 0 ? <p className="text-sm text-muted">Aucun commentaire.</p> : null}
      </div>
      {user ? (
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <input
            value={text}
            maxLength={400}
            onChange={(e) => setText(e.target.value)}
            placeholder="Commentaire…"
            className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-4 outline-none"
          />
          <button
            type="submit"
            disabled={busy || !text.trim()}
            className="min-h-11 shrink-0 rounded-full bg-ink px-4 text-surface disabled:opacity-50"
          >
            {busy ? "…" : "Envoyer"}
          </button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-muted">Connectez-vous pour commenter.</p>
      )}
      {error ? <p className="mt-3 text-sm text-accent">{error}</p> : null}
    </Shell>
  );
}
