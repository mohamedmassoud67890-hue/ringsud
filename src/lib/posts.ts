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

export async function countView(postId: string) {
  const key = `ringsud-view-${postId}`;
  if (sessionStorage.getItem(key)) return;
  await updateDoc(doc(db(), "posts", postId), { views: increment(1) });
  sessionStorage.setItem(key, "1");
}

export async function addComment(postId: string, text: string, authorId: string, authorName: string) {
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
  batch.update(doc(store, "posts", postId), { comments: increment(1) });
  await batch.commit();
}

export async function ensureUser(uid: string, name: string, email: string) {
  const ref = doc(db(), "users", uid);
  const existing = await getDoc(ref);
  if (!existing.exists()) {
    await setDoc(ref, { name, email, createdAt: serverTimestamp() });
  }
}
