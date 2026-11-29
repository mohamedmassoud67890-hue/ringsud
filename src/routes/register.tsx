import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";
import { explain } from "@/lib/errors";
import { firebaseReady } from "@/lib/firebase";
import { ensureUser } from "@/lib/posts";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const { user, ready } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) navigate({ to: "/" });
  }, [ready, user, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const fb = firebaseReady();
    if (!fb || busy) return;
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      setError("Le nom doit contenir au moins 2 caractères.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const cred = await createUserWithEmailAndPassword(fb.auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: cleanName });
      await cred.user.reload();
      await ensureUser(cred.user.uid, cleanName, email.trim());
      navigate({ to: "/" });
    } catch (err) {
      const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
      if (code.includes("email-already")) setError("Cet e-mail est déjà utilisé.");
      else if (code.includes("invalid-email")) setError("Cet e-mail n'est pas valide.");
      else if (code.includes("weak-password")) setError("Le mot de passe doit contenir au moins 6 caractères.");
      else if (code.includes("operation-not-allowed")) setError("Activez Email/Password dans Firebase Authentication.");
      else setError(explain(err, "Inscription impossible."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <h1 className="mb-1 font-display text-3xl">Inscription</h1>
      <p className="mb-6 text-sm text-muted">Nom, e-mail et mot de passe. Un compte par personne.</p>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="block">
          <span className="mb-1 block text-sm text-muted">Nom</span>
          <input
            required
            minLength={2}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-h-11 w-full rounded-2xl border border-line bg-surface px-4 outline-none focus:border-ink"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm text-muted">E-mail</span>
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-11 w-full rounded-2xl border border-line bg-surface px-4 outline-none focus:border-ink"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm text-muted">Mot de passe</span>
          <input
            required
            minLength={6}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="min-h-11 w-full rounded-2xl border border-line bg-surface px-4 outline-none focus:border-ink"
          />
        </label>
        {error ? <p className="text-sm text-accent">{error}</p> : null}
        <button type="submit" disabled={busy} className="motion-press mt-2 min-h-11 rounded-full bg-accent text-accent-ink disabled:opacity-50">
          {busy ? "Création…" : "Créer le compte"}
        </button>
      </form>
      <p className="mt-4 text-sm text-muted">
        Déjà un compte ?{" "}
        <Link to="/login" className="text-ink underline">
          Se connecter
        </Link>
      </p>
    </Shell>
  );
}
