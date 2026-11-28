import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PostCard } from "@/components/post-card";
import { Shell } from "@/components/shell";
import { explain } from "@/lib/errors";
import { watchUserPosts, type Post } from "@/lib/posts";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user, ready } = useSession();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const uid = user?.uid;

  useEffect(() => {
    if (!uid) return;
    setLoaded(false);
    return watchUserPosts(
      uid,
      (rows) => {
        setPosts(rows);
        setLoaded(true);
        setError("");
      },
      (message) => {
        setLoaded(true);
        setError(explain({ message }, "Impossible de charger votre profil."));
      },
    );
  }, [uid]);

  return (
    <Shell>
      {!ready ? (
        <p className="text-muted">Chargement…</p>
      ) : !user ? (
        <p>
          <Link to="/login" className="underline">
            Connectez-vous
          </Link>{" "}
          pour voir votre profil.
        </p>
      ) : (
        <>
          <h1 className="font-display text-3xl">{user.displayName || "Auteur"}</h1>
          <p className="mb-6 text-sm text-muted">
            {user.email} · {loaded ? posts.length : "…"} messages
          </p>
          {error ? <p className="mb-4 text-sm text-accent">{error}</p> : null}
          {!loaded ? <p className="text-muted">Chargement de vos messages…</p> : null}
          {loaded && posts.length === 0 && !error ? (
            <p className="text-muted">Vous n'avez encore rien publié.</p>
          ) : null}
          <div className="mt-4 flex flex-col gap-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} uid={user.uid} />
            ))}
          </div>
        </>
      )}
    </Shell>
  );
}
