"use client";

import { useEffect, useState } from "react";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirebaseApp, isFirebaseConfigured } from "@/lib/firebase/client";

export function FirebaseStatus() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const configured = isFirebaseConfigured();
  const app = mounted && configured ? getFirebaseApp() : null;
  const ready = Boolean(app);

  useEffect(() => {
    if (!app || !process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID) return;
    void isSupported().then((supported) => {
      if (supported) getAnalytics(app);
    });
  }, [app]);

  if (!mounted) {
    return (
      <span className="inline-flex items-center gap-2 text-xs text-zinc-500">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-400" />
        Checking Firebase…
      </span>
    );
  }

  if (!configured || !ready) {
    return (
      <span className="text-xs font-medium text-amber-700">
        Add Firebase env vars (see .env.example)
      </span>
    );
  }

  return (
    <span className="text-xs font-medium text-emerald-700">
      Firebase client initialized
    </span>
  );
}
