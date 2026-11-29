import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from "firebase/firestore";
import { firebaseReady } from "@/lib/firebase";

export type Post = {
  id: string;
  text: string;
  authorId: string;
  authorName: string;
  gems: number;
  gemBy: string[];
  views: number;
  comments: number;
  outsideComments: number;
  createdAt: Timestamp | null;
};

export type Comment = {
  id: string;
  text: string;
  authorId: string;
  authorName: string;
  postId: string;
  createdAt: Timestamp | null;
};

export type InteractionKind = "gem" | "comment";

export type InteractedPost = {
  post: Post;
  kinds: InteractionKind[];
};

function db() {
  const fb = firebaseReady();
  if (!fb) throw new Error("Firebase n'est pas prêt");
  return fb.db;
}

function asPost(id: string, data: Omit<Post, "id">): Post {
  return {
    id,
    text: data.text ?? "",
    authorId: data.authorId ?? "",
    authorName: data.authorName ?? "",
    gems: data.gems ?? 0,
    gemBy: data.gemBy ?? [],
    views: data.views ?? 0,
    comments: data.comments ?? 0,
    outsideComments: typeof data.outsideComments === "number" ? data.outsideComments : (data.comments ?? 0),
    createdAt: data.createdAt ?? null,
  };
}

export function watchPosts(onData: (posts: Post[]) => void, onError: (message: string) => void) {
  const q = query(collection(db(), "posts"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => asPost(d.id, d.data() as Omit<Post, "id">))),
    (err) => onError(err.message),
  );
}

export type PublicUser = { id: string; name: string };

export function watchUsers(onData: (users: PublicUser[]) => void, onError: (message: string) => void) {
  return onSnapshot(
    collection(db(), "users"),
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          name: String(d.data().name ?? ""),
        })),
      );
    },
    (err) => onError(err.message),
  );
}

export function watchUser(uid: string, onData: (user: { name: string } | null) => void, onError: (message: string) => void) {
  return onSnapshot(
    doc(db(), "users", uid),
    (snap) => {
      if (!snap.exists()) onData(null);
      else onData({ name: String(snap.data().name ?? "") });
    },
    (err) => onError(err.message),
  );
}

export function watchUserPosts(uid: string, onData: (posts: Post[]) => void, onError: (message: string) => void) {
  const q = query(collection(db(), "posts"), where("authorId", "==", uid));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => asPost(d.id, d.data() as Omit<Post, "id">));
      rows.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      onData(rows);
    },
    (err) => onError(err.message),
  );
}

export function watchInteractedPosts(
  uid: string,
  onData: (rows: InteractedPost[]) => void,
  onError: (message: string) => void,
) {
  let gemPosts: Post[] = [];
  let commentPostIds = new Set<string>();
  const fetched = new Map<string, Post>();
  let gemReady = false;
  let commentsReady = false;
  let cancelled = false;
  let commentGen = 0;

  function emit() {
    if (!gemReady || !commentsReady || cancelled) return;
    const byId = new Map<string, InteractedPost>();
    for (const post of gemPosts) {
      const kinds: InteractionKind[] = ["gem"];
      if (commentPostIds.has(post.id)) kinds.push("comment");
      byId.set(post.id, { post, kinds });
    }
    for (const id of commentPostIds) {
      if (byId.has(id)) continue;
      const post = fetched.get(id);
      if (!post) continue;
      byId.set(id, { post, kinds: ["comment"] });
    }
    const rows = [...byId.values()].sort(
      (a, b) => (b.post.createdAt?.toMillis?.() ?? 0) - (a.post.createdAt?.toMillis?.() ?? 0),
    );
    onData(rows);
  }

  const gemQuery = query(collection(db(), "posts"), where("gemBy", "array-contains", uid));
  const unsubGems = onSnapshot(
    gemQuery,
    (snap) => {
      gemPosts = snap.docs.map((d) => asPost(d.id, d.data() as Omit<Post, "id">));
      gemReady = true;
      emit();
    },
    (err) => onError(err.message),
  );

  const commentQuery = query(collection(db(), "comments"), where("authorId", "==", uid));
  const unsubComments = onSnapshot(
    commentQuery,
    (snap) => {
      const gen = ++commentGen;
      const ids = [
        ...new Set(
          snap.docs
            .map((d) => d.get("postId"))
            .filter((id): id is string => typeof id === "string" && id.length > 0),
        ),
      ];
      commentPostIds = new Set(ids);
      for (const id of [...fetched.keys()]) {
        if (!commentPostIds.has(id)) fetched.delete(id);
      }
      const missing = ids.filter((id) => !fetched.has(id));
      void Promise.all(
        missing.map(async (id) => {
          const snapPost = await getDoc(doc(db(), "posts", id));
          if (!snapPost.exists()) return;
          fetched.set(id, asPost(snapPost.id, snapPost.data() as Omit<Post, "id">));
        }),
      )
        .then(() => {
          if (cancelled || gen !== commentGen) return;
          commentsReady = true;
          emit();
        })
        .catch((err: unknown) => {
          if (cancelled || gen !== commentGen) return;
          onError(err instanceof Error ? err.message : "Impossible de charger les interactions.");
        });
    },
    (err) => onError(err.message),
  );

  return () => {
    cancelled = true;
    unsubGems();
    unsubComments();
  };
}

export function watchPost(id: string, onData: (post: Post | null) => void, onError: (m: string) => void) {
  return onSnapshot(
    doc(db(), "posts", id),
    (snap) => {
      if (!snap.exists()) onData(null);
      else onData(asPost(snap.id, snap.data() as Omit<Post, "id">));
    },
    (err) => onError(err.message),
  );
}

export function watchComments(postId: string, onData: (rows: Comment[]) => void, onError: (m: string) => void) {
  const q = query(collection(db(), "comments"), where("postId", "==", postId));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Comment, "id">) }));
      rows.sort((a, b) => (a.createdAt?.toMillis?.() ?? 0) - (b.createdAt?.toMillis?.() ?? 0));
      onData(rows);
    },
    (err) => onError(err.message),
  );
}

export async function publishPost(text: string, authorId: string, authorName: string) {
  const clean = text.trim();
  if (!clean) throw new Error("Écrivez quelque chose d'abord");
  if (clean.length > 400) throw new Error("Le texte est trop long");
  await addDoc(collection(db(), "posts"), {
    text: clean,
    authorId,
    authorName: authorName.trim() || "Auteur",
    gems: 0,
    gemBy: [],
    views: 0,
    comments: 0,
    outsideComments: 0,
    createdAt: serverTimestamp(),
  });
}

export async function toggleGem(post: Post, uid: string) {
  const liked = post.gemBy.includes(uid);
  await updateDoc(doc(db(), "posts", post.id), {
    gemBy: liked ? arrayRemove(uid) : arrayUnion(uid),
    gems: increment(liked ? -1 : 1),
  });
}

export async function countView(postId: string, viewerId: string | null, authorId: string) {
  if (viewerId && viewerId === authorId) return;
  const key = `ringsud-view-${postId}`;
  if (sessionStorage.getItem(key)) return;
  await updateDoc(doc(db(), "posts", postId), { views: increment(1) });
  sessionStorage.setItem(key, "1");
}

export async function addComment(
  postId: string,
  text: string,
  authorId: string,
  authorName: string,
  postAuthorId: string,
) {
  const clean = text.trim();
  if (!clean) throw new Error("Écrivez un commentaire");
  if (clean.length > 400) throw new Error("Le commentaire est trop long");
  const store = db();
  const ref = doc(collection(store, "comments"));
  const batch = writeBatch(store);
  batch.set(ref, {
    text: clean,
    authorId,
    authorName: authorName.trim() || "Auteur",
    postId,
    createdAt: serverTimestamp(),
  });
  batch.update(doc(store, "posts", postId), {
    comments: increment(1),
    ...(authorId !== postAuthorId ? { outsideComments: increment(1) } : {}),
  });
  await batch.commit();
}

export function postPoints(post: Post) {
  const gemsFromOthers = post.gemBy.filter((id) => id !== post.authorId).length;
  return 3 + post.views + post.outsideComments * 3 + gemsFromOthers * 2;
}

export function totalPoints(posts: Post[]) {
  return posts.reduce((sum, post) => sum + postPoints(post), 0);
}

export async function ensureUser(uid: string, name: string, email: string) {
  const ref = doc(db(), "users", uid);
  const existing = await getDoc(ref);
  if (!existing.exists()) {
    await setDoc(ref, { name, email, createdAt: serverTimestamp() });
  }
}
