import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import Landing from "../features/intro/Landing";
import LoginDialog from "../features/auth/LoginDialog";
const CloudWorkspace = lazy(() => import("../features/sync/CloudWorkspace"));
import { supabase } from "../lib/supabase";
export default function Root() {
  const [session, setSession] = useState<Session | null>(null);
  const [view, setView] = useState<"intro" | "workspace">("intro");
  const [login, setLogin] = useState(false);
  const [checking, setChecking] = useState(true);
  const close = useCallback(() => setLogin(false), []);
  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return;
    }
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      if (active) {
        setSession(s);
        setChecking(false);
        if (!s) setView("intro");
      }
    });
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (active) {
          setSession(error ? null : data.session);
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  if (view === "workspace" && session)
    return (
      <Suspense
        fallback={
          <section className="sync-loader" role="status">
            Kişisel alanın yükleniyor…
          </section>
        }
      >
        <CloudWorkspace
          key={session.user.id}
          userId={session.user.id}
          onHome={() => setView("intro")}
          onSignOut={async () => {
            const { error } = await supabase!.auth.signOut({ scope: "local" });
            if (error) throw error;
            setView("intro");
            setSession(null);
          }}
        />
      </Suspense>
    );
  return (
    <>
      <Landing
        onEnter={() => {
          if (checking) return;
          if (session) setView("workspace");
          else setLogin(true);
        }}
      />
      {login && (
        <LoginDialog
          onClose={close}
          onSuccess={() => {
            setLogin(false);
            setView("workspace");
          }}
        />
      )}
    </>
  );
}
