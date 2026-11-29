import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { signOut } from "firebase/auth";
import { Home, LogOut, TrendingUp, User } from "lucide-react";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/ad-slot";
import { SearchBox } from "@/components/search-box";
import { sidebarAds } from "@/lib/ads";
import { firebaseReady } from "@/lib/firebase";
import { useSession } from "@/lib/use-session";

const titles: Record<string, string> = {
  "/": "Accueil",
  "/profile": "Profil",
  "/login": "Connexion",
  "/register": "Inscription",
  "/about": "À propos",
  "/terms": "Conditions",
  "/privacy": "Politique",
  "/contact": "Contact",
};

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

export function Avatar({ name, size = "h-9 w-9 text-sm" }: { name: string; size?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-accent/10 font-semibold text-accent ${size}`}>
      {initials(name)}
    </span>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { user, ready } = useSession();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const title = titles[path] ?? (path.startsWith("/post/") ? "Publication" : path.startsWith("/user/") ? "Profil" : "");
  const name = user?.displayName || "Auteur";

  async function logout() {
    const fb = firebaseReady();
    if (!fb) return;
    await signOut(fb.auth);
    navigate({ to: "/" });
  }

  const side = (to: "/" | "/profile", label: string, Icon: typeof Home) => (
    <Link
      to={to}
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 ${path === to ? "bg-accent/10 font-semibold text-accent" : "text-ink"}`}
    >
      <Icon className="h-5 w-5" />
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <div className="flex min-w-0 items-center gap-4">
            <Link to="/" className="text-2xl font-bold tracking-tight">
              <span className="text-ink">ring</span>
              <span className="text-accent">Sud</span>
            </Link>
            {title ? <span className="truncate font-semibold text-ink">{title}</span> : null}
          </div>
          <nav className="flex items-center gap-3 text-sm">
            {!ready ? (
              <span className="px-3 text-muted">…</span>
            ) : user ? (
              <>
                <Link to="/profile" className="flex min-w-0 items-center gap-2">
                  <Avatar name={name} />
                  <span className="hidden min-w-0 flex-col leading-tight sm:flex">
                    <span className="truncate font-bold text-ink">{name}</span>
                    <span className="text-xs text-muted">Mon Profil</span>
                  </span>
                </Link>
                <button type="button" onClick={logout} className="inline-flex min-h-11 items-center px-2 text-muted">
                  Se Déconnecter
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="inline-flex min-h-11 items-center px-2 text-muted">
                  Connexion
                </Link>
                <Link to="/register" className="motion-press inline-flex min-h-11 items-center rounded-full bg-accent px-3 text-accent-ink">
                  Inscription
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        <aside className="hidden w-52 shrink-0 md:block">
          <nav className="sticky top-20 flex flex-col gap-1 text-sm">
            {side("/", "Accueil", Home)}
            <div className="px-1 py-2">
              <SearchBox />
            </div>
            {user ? side("/profile", "Profil", User) : null}
            {user ? (
              <button type="button" onClick={logout} className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-ink">
                <LogOut className="h-5 w-5" />
                Déconnexion
              </button>
            ) : null}
            <div className="my-3 border-t border-line" />
            <p className="px-3 text-xs font-bold text-muted">Trending</p>
            {["Climat", "Nouveautés"].map((t) => (
              <span key={t} className="flex min-h-11 items-center gap-3 px-3 text-ink">
                <TrendingUp className="h-5 w-5" />
                {t}
              </span>
            ))}
          </nav>
        </aside>
        <main className="motion-page min-w-0 max-w-xl flex-1">
          <div className="mb-4 md:hidden">
            <SearchBox />
          </div>
          {children}
        </main>
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-20 flex flex-col gap-4">
            <div className="motion-card rounded-2xl border border-line bg-surface/80 p-4">
              <p className="mb-3 font-bold text-ink">Membres Populaires</p>
              <div className="flex flex-col gap-3">
                {["Amina F.", "Thomas L.", "Chloe R."].map((m) => (
                  <div key={m} className="flex items-center gap-3 text-sm">
                    <Avatar name={m} />
                    <span className="truncate">{m}</span>
                  </div>
                ))}
              </div>
            </div>
            <AdSlot ads={sidebarAds} />
          </div>
        </aside>
      </div>
      <footer className="border-t border-line">
        <nav className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-2 px-4 py-4 text-sm text-muted">
          <Link to="/about" className="hover:text-ink">
            À propos
          </Link>
          <Link to="/terms" className="hover:text-ink">
            Conditions
          </Link>
          <Link to="/privacy" className="hover:text-ink">
            Politique d'utilisation
          </Link>
          <Link to="/contact" className="hover:text-ink">
            Contact
          </Link>
        </nav>
      </footer>
    </div>
  );
}
