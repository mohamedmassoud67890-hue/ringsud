import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { signOut } from "firebase/auth";
import type { ReactNode } from "react";
import { firebaseReady } from "@/lib/firebase";
import { useSession } from "@/lib/use-session";

export function Shell({ children }: { children: ReactNode }) {
  const { user, ready } = useSession();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  async function logout() {
    const fb = firebaseReady();
    if (!fb) return;
    await signOut(fb.auth);
    navigate({ to: "/" });
  }

  const item = (to: "/" | "/profile" | "/login" | "/register", label: string) => (
    <Link
      to={to}
      className={`inline-flex min-h-11 items-center rounded-full px-3 ${path === to ? "bg-ink text-surface" : "text-muted"}`}
    >
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-2">
          <Link to="/" className="font-display text-2xl tracking-tight text-ink">
            ringsud
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            {!ready ? (
              <span className="px-3 text-muted">…</span>
            ) : user ? (
              <>
                {item("/profile", "Profil")}
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex min-h-11 items-center rounded-full px-3 text-muted"
                >
                  Sortie
                </button>
              </>
            ) : (
              <>
                {item("/login", "Connexion")}
                {item("/register", "Inscription")}
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-4 py-6">{children}</main>
    </div>
  );
}
