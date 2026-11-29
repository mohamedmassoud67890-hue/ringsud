import { createFileRoute } from "@tanstack/react-router";
import { PenLine } from "lucide-react";
import { useEffect, useState } from "react";
import { PostCard } from "@/components/post-card";
import { Shell } from "@/components/shell";
import { explain } from "@/lib/errors";
import { publishPost, watchPosts, type Post } from "@/lib/posts";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { user, ready } = useSession();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(
    () =>
      watchPosts(
        (rows) => {
          setPosts(rows);
          setLoaded(true);
          setError("");
        },
        (message) => {
          setLoaded(true);
          setError(explain({ message }, "Impossible de charger les messages."));
        },
      ),
    [],
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || busy) return;
    setBusy(true);
    setError("");
    try {
      await publishPost(text, user.uid, user.displayName || "Auteur");
      setText("");
      setOpen(false);
    } catch (err) {
      setError(explain(err, "Publication impossible"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <p className="mb-5 text-sm text-muted">Publiez, et le monde lit votre message. Texte seulement.</p>
      {!ready ? null : user ? (
        open ? (
        <form onSubmit={submit} className="motion-card mb-6 rounded-2xl border border-line bg-surface p-4">
          <label className="sr-only" htmlFor="composer">
            Votre message
          </label>
          <textarea
            id="composer"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={400}
            rows={3}
            placeholder="Partagez une pensée... (400 chars max)"
            className="w-full resize-none bg-transparent text-lg outline-none"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-muted">{text.trim().length}/400</span>
            <button
              type="submit"
              disabled={busy || !text.trim()}
              className="motion-press min-h-11 rounded-full bg-accent px-5 text-accent-ink disabled:opacity-50"
            >
              {busy ? "Publication…" : "Publier"}
            </button>
          </div>
        </form>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="motion-press mb-6 flex min-h-11 w-full items-center gap-3 rounded-2xl border border-line bg-surface px-4 text-muted shadow-sm"
          >
            <PenLine className="h-5 w-5" />
            Publier un message
          </button>
        )
      ) : (
        <p className="mb-6 rounded-card border border-dashed border-line p-4 text-sm text-muted">
          Connectez-vous pour publier. La lecture est ouverte à tous.
        </p>
      )}
      {error ? <p className="mb-4 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-accent">{error}</p> : null}
      <div className="flex flex-col gap-3">
        {!loaded ? (
          <p className="py-12 text-center text-muted">Chargement des messages…</p>
        ) : posts.length === 0 && !error ? (
          <p className="py-12 text-center text-muted">Aucun message pour l'instant. Soyez le premier.</p>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} uid={user?.uid ?? null} />)
        )}
      </div>
    </Shell>
  );
}
