import { onAuthStateChanged, type User } from "firebase/auth";
import { useEffect, useState } from "react";
import { firebaseReady } from "@/lib/firebase";

export function useSession() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const fb = firebaseReady();
    if (!fb) return;
    return onAuthStateChanged(fb.auth, (next) => {
      setUser(next);
      setReady(true);
    });
  }, []);

  return { user, ready };
}
