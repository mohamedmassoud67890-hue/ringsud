import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";
import { explain } from "@/lib/errors";
import { firebaseReady } from "@/lib/firebase";
import { useSession } from "@/lib/use-session";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { user, ready } = useSession();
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
    setBusy(true);
    setError("");
    try {
      await signInWithEmailAndPassword(fb.auth, email.trim(), password);
      navigate({ to: "/" });
    } catch (err) {
      const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
      if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
        setError("E-mail ou mot de passe incorrect.");
      } else if (code.includes("too-many-requests")) {
        setError("Trop de tentatives. Réessayez plus tard.");
      } else if (code.includes("operation-not-allowed")) {
        setError("Activez Email/Password dans Firebase Authentication.");
      } else {
        setError(explain(err, "Connexion impossible."));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <h1 className="mb-1 font-display text-3xl">Connexion</h1>
      <p className="mb-6 text-sm text-muted">E-mail et mot de passe.</p>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Field label="E-mail" type="email" autoComplete="email" value={email} onChange={setEmail} />
        <Field label="Mot de passe" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
        {error ? <p className="text-sm text-accent">{error}</p> : null}
        <button type="submit" disabled={busy} className="motion-press mt-2 min-h-11 rounded-full bg-accent text-accent-ink disabled:opacity-50">
          {busy ? "Connexion…" : "Entrer"}
        </button>
      </form>
      <p className="mt-4 text-sm text-muted">
        Pas encore de compte ?{" "}
        <Link to="/register" className="text-ink underline">
          Créer un compte
        </Link>
      </p>
    </Shell>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-muted">{label}</span>
      <input
        required
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-2xl border border-line bg-surface px-4 outline-none focus:border-ink"
      />
    </label>
  );
}
