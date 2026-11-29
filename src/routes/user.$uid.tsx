import { createFileRoute, Link } from "@tanstack/react-router";
import { PenLine, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { PostCard } from "@/components/post-card";
import { Avatar, Shell } from "@/components/shell";
import { explain } from "@/lib/errors";
import { totalPoints, watchUser, watchUserPosts, type Post } from "@/lib/posts";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/user/$uid")({
  component: PublicProfile,
});

function PublicProfile() {
  const { uid } = Route.useParams();
  const { user } = useSession();
  const [posts, setPosts] = useState<Post[]>([]);
  const [name, setName] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoaded(false);
    setPosts([]);
    return watchUserPosts(
      uid,
      (rows) => {
        setPosts(rows);
        setLoaded(true);
        setError("");
      },
      (message) => {
        setLoaded(true);
        setError(explain({ message }, "Impossible de charger ce profil."));
      },
    );
  }, [uid]);

  useEffect(() => {
    return watchUser(
      uid,
      (profile) => setName(profile?.name ?? ""),
      () => setName(""),
    );
  }, [uid]);

  const display = name || posts[0]?.authorName || "Auteur";
  const mine = user?.uid === uid;

  return (
    <Shell>
      <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        <div className="h-28 bg-[linear-gradient(120deg,#1f6f6a_0%,#c4512c_70%,#1c1915_100%)]" />
        <div className="px-5 pb-5">
          <div className="-mt-10 mb-3 inline-flex rounded-full border-4 border-surface bg-surface">
            <Avatar name={display} size="h-20 w-20 text-2xl" />
          </div>
          <h1 className="font-display text-3xl leading-none">{display}</h1>
          <p className="mt-1 text-sm text-muted">Profil public</p>
          <dl className="mt-5 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-bg px-2 py-3">
              <dt className="text-muted">
                <PenLine className="mx-auto h-4 w-4" />
              </dt>
              <dd className="mt-1 text-lg font-semibold text-ink">{loaded ? posts.length : "…"}</dd>
              <p className="text-xs text-muted">Messages</p>
            </div>
            <div className="rounded-xl bg-bg px-2 py-3">
              <dt className="text-muted">
                <Sparkles className="mx-auto h-4 w-4" />
              </dt>
              <dd className="mt-1 text-lg font-semibold text-ink">{loaded ? totalPoints(posts) : "…"}</dd>
              <p className="text-xs text-muted">Points</p>
            </div>
          </dl>
          {mine ? (
            <Link to="/profile" className="mt-4 inline-flex min-h-11 items-center text-sm text-accent underline">
              Ouvrir mon espace privé
            </Link>
          ) : null}
        </div>
      </section>
      {error ? <p className="mt-4 text-sm text-accent">{error}</p> : null}
      {!loaded ? <p className="mt-4 text-muted">Chargement des messages…</p> : null}
      {loaded && posts.length === 0 && !error ? (
        <p className="mt-4 rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          Aucun message publié.
        </p>
      ) : null}
      <div className="mt-4 flex flex-col gap-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} uid={user?.uid ?? null} />
        ))}
      </div>
    </Shell>
  );
}
