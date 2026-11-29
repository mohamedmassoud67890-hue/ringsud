import { createFileRoute, Link } from "@tanstack/react-router";
import { Gem, MessageCircle, PenLine } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { PostCard } from "@/components/post-card";
import { Avatar, Shell } from "@/components/shell";
import { explain } from "@/lib/errors";
import { watchInteractedPosts, watchUserPosts, type InteractedPost, type Post } from "@/lib/posts";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

type Tab = "mine" | "activity";

function ProfilePage() {
  const { user, ready } = useSession();
  const [tab, setTab] = useState<Tab>("mine");
  const [posts, setPosts] = useState<Post[]>([]);
  const [activity, setActivity] = useState<InteractedPost[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activityLoaded, setActivityLoaded] = useState(false);
  const [error, setError] = useState("");
  const [activityError, setActivityError] = useState("");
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

  useEffect(() => {
    if (!uid) return;
    setActivityLoaded(false);
    return watchInteractedPosts(
      uid,
      (rows) => {
        setActivity(rows);
        setActivityLoaded(true);
        setActivityError("");
      },
      (message) => {
        setActivityLoaded(true);
        setActivityError(explain({ message }, "Impossible de charger vos interactions."));
      },
    );
  }, [uid]);

  const gemCount = activity.filter((row) => row.kinds.includes("gem")).length;
  const commentCount = activity.filter((row) => row.kinds.includes("comment")).length;
  const name = user?.displayName || "Auteur";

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
          <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
            <div className="h-28 bg-[linear-gradient(120deg,#0078D4_0%,#0B3A66_55%,#1F2328_100%)]" />
            <div className="px-5 pb-5">
              <div className="-mt-10 mb-3 inline-flex rounded-full border-4 border-surface bg-surface">
                <Avatar name={name} size="h-20 w-20 text-2xl" />
              </div>
              <h1 className="font-display text-3xl leading-none">{name}</h1>
              <p className="mt-1 text-sm text-muted">{user.email}</p>
              <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
                <Stat icon={<PenLine className="mx-auto h-4 w-4" />} label="Messages" value={loaded ? posts.length : "…"} />
                <Stat icon={<Gem className="mx-auto h-4 w-4" />} label="Gemmes" value={activityLoaded ? gemCount : "…"} />
                <Stat
                  icon={<MessageCircle className="mx-auto h-4 w-4" />}
                  label="Commentaires"
                  value={activityLoaded ? commentCount : "…"}
                />
              </dl>
            </div>
          </section>

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1" role="tablist">
            <TabButton active={tab === "mine"} onClick={() => setTab("mine")}>
              Mes messages
            </TabButton>
            <TabButton active={tab === "activity"} onClick={() => setTab("activity")}>
              Interactions
            </TabButton>
          </div>

          {tab === "mine" ? (
            <div className="mt-4">
              {error ? <p className="mb-4 text-sm text-accent">{error}</p> : null}
              {!loaded ? <p className="text-muted">Chargement de vos messages…</p> : null}
              {loaded && posts.length === 0 && !error ? (
                <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
                  Vous n'avez encore rien publié.
                </p>
              ) : null}
              <div className="mt-3 flex flex-col gap-3">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} uid={user.uid} />
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-4">
              {activityError ? <p className="mb-4 text-sm text-accent">{activityError}</p> : null}
              {!activityLoaded ? <p className="text-muted">Chargement de vos interactions…</p> : null}
              {activityLoaded && activity.length === 0 && !activityError ? (
                <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
                  Aucune gemme ni commentaire pour l'instant.
                </p>
              ) : null}
              <div className="mt-3 flex flex-col gap-3">
                {activity.map((row) => (
                  <div key={row.post.id}>
                    <p className="mb-1 flex flex-wrap gap-2 text-xs text-muted">
                      {row.kinds.includes("gem") ? (
                        <span className="rounded-full bg-accent/10 px-2 py-1 font-semibold text-accent">Gemmé</span>
                      ) : null}
                      {row.kinds.includes("comment") ? (
                        <span className="rounded-full bg-ink/5 px-2 py-1 font-semibold text-ink">Commenté</span>
                      ) : null}
                    </p>
                    <PostCard post={row.post} uid={user.uid} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </Shell>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: number | string }) {
  return (
    <div className="rounded-xl bg-bg px-2 py-3">
      <dt className="text-muted">{icon}</dt>
      <dd className="mt-1 text-lg font-semibold text-ink">{value}</dd>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`min-h-11 rounded-lg text-sm ${active ? "bg-ink font-semibold text-white" : "text-muted"}`}
    >
      {children}
    </button>
  );
}
