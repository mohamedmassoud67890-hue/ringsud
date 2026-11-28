export function explain(err: unknown, fallback: string) {
  const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
  const message = err && typeof err === "object" && "message" in err ? String(err.message) : "";
  if (code.includes("permission-denied") || message.includes("permission")) {
    return "Accès refusé. Publiez les règles Firestore, puis réessayez.";
  }
  if (code.includes("unavailable") || message.includes("offline")) {
    return "Connexion à Firebase impossible pour le moment.";
  }
  if (message.includes("index")) {
    return "Un index Firestore est requis pour cette liste.";
  }
  if (message && !message.startsWith("Firebase") && !message.includes("Missing")) return message;
  return fallback;
}
