import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { watchPosts, watchUsers, type Post, type PublicUser } from "@/lib/posts";

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
}

export function SearchBox() {
  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(
    () =>
      watchPosts(
        (rows) => {
          setPosts(rows);
          setReady(true);
        },
        () => setReady(true),
      ),
    [],
  );

  useEffect(
    () =>
      watchUsers(
        (rows) => setUsers(rows),
        () => setUsers([]),
      ),
    [],
  );

  useEffect(() => {
    if (expanded) inputRef.current?.focus();
  }, [expanded]);

  const needle = fold(query);
  const results = useMemo(() => {
    if (needle.length < 2) return { people: [] as PublicUser[], messages: [] as Post[] };
    const people = new Map<string, PublicUser>();
    for (const user of users) {
      if (fold(user.name).includes(needle)) people.set(user.id, user);
    }
    for (const post of posts) {
      if (post.authorId && fold(post.authorName).includes(needle) && !people.has(post.authorId)) {
        people.set(post.authorId, { id: post.authorId, name: post.authorName || "Auteur" });
      }
    }
    const messages = posts.filter(
      (post) => fold(post.text).includes(needle) || fold(post.authorName).includes(needle),
    );
    return {
      people: [...people.values()].slice(0, 6),
      messages: messages.slice(0, 6),
    };
  }, [needle, posts, users]);

  const show = open && needle.length >= 2;

  return (
    <div className="relative">
      {expanded ? (
        <label className="motion-card flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3">
          <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span className="sr-only">Rechercher</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => {
              window.setTimeout(() => {
                if (!query.trim()) {
                  setExpanded(false);
                  setOpen(false);
                }
              }, 180);
            }}
            placeholder="Personne ou message"
            className="w-full bg-transparent text-sm outline-none"
          />
        </label>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="motion-press flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-ink"
        >
          <Search className="h-5 w-5" />
          Recherche
        </button>
      )}
      {show ? (
        <div className="absolute z-20 mt-2 max-h-80 w-full min-w-64 overflow-auto rounded-2xl border border-line bg-surface p-2 shadow-lg">
          {!ready ? <p className="px-2 py-3 text-sm text-muted">Recherche…</p> : null}
          {ready && results.people.length === 0 && results.messages.length === 0 ? (
            <p className="px-2 py-3 text-sm text-muted">Aucun résultat.</p>
          ) : null}
          {results.people.length > 0 ? <p className="px-2 pt-1 text-xs font-bold text-muted">Personnes</p> : null}
          {results.people.map((person) => (
            <Link
              key={person.id}
              to="/user/$uid"
              params={{ uid: person.id }}
              onClick={() => {
                setOpen(false);
                setExpanded(false);
                setQuery("");
              }}
              className="block rounded-lg px-2 py-2 text-sm hover:bg-accent/10"
            >
              {person.name || "Auteur"}
            </Link>
          ))}
          {results.messages.length > 0 ? <p className="px-2 pt-2 text-xs font-bold text-muted">Messages</p> : null}
          {results.messages.map((post) => (
            <Link
              key={post.id}
              to="/post/$postId"
              params={{ postId: post.id }}
              onClick={() => {
                setOpen(false);
                setExpanded(false);
                setQuery("");
              }}
              className="block rounded-lg px-2 py-2 hover:bg-accent/10"
            >
              <span className="block truncate text-sm">{post.text}</span>
              <span className="text-xs text-muted">{post.authorName || "Auteur"}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
