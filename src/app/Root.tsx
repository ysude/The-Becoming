import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import Landing from "../features/intro/Landing";
import LoginDialog from "../features/auth/LoginDialog";
const CloudWorkspace = lazy(() => import("../features/sync/CloudWorkspace"));
import { supabase } from "../lib/supabase";
export default function Root() {
  const [session, setSession] = useState<Session | null>(null);
  const [view, setView] = useState<"intro" | "workspace">("intro");
  const [local, setLocal] = useState(false);
  const [offlineId, setOfflineId] = useState<string | null>(null);
  const [lastId, setLastId] = useState(() =>
    localStorage.getItem("becoming.last-account"),
  );
  const [login, setLogin] = useState(false);
  const [recovery, setRecovery] = useState(
    () =>
      sessionStorage.getItem("becoming.recovery-flow") === "1" ||
      new URLSearchParams(location.search).get("recovery") === "1",
  );
  const close = useCallback(() => {
    setLogin(false);
    setRecovery(false);
    sessionStorage.removeItem("becoming.recovery-flow");
    history.replaceState(null, "", location.pathname);
  }, []);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, s) => {
      if (!active) return;
      setSession(s);
      if (s) {
        localStorage.setItem("becoming.last-account", s.user.id);
        setLastId(s.user.id);
      }
      if (event === "PASSWORD_RECOVERY") {
        setRecovery(true);
        setLogin(true);
        sessionStorage.setItem("becoming.recovery-flow", "1");
      }
      if (!s && !local && !offlineId) setView("intro");
    });
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (active && !error) {
          setSession(data.session);
          if (data.session) setView("workspace");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [local, offlineId]);
  const userId = !local ? session?.user.id || offlineId : null;
  return (
    <>
      {view === "workspace" && (local || userId) ? (
        <Suspense
          fallback={
            <section className="sync-loader" role="status">
              Kişisel alanın yükleniyor…
            </section>
          }
        >
          <CloudWorkspace
            key={`${userId || "local"}.${!!session && !local}`}
            userId={userId}
            cloud={!!session && !local}
            email={!local ? session?.user.email : undefined}
            onHome={() => setView("intro")}
            onLogin={() => setLogin(true)}
            onSignOut={async () => {
              if (supabase) {
                const { error } = await supabase.auth.signOut({
                  scope: "local",
                });
                if (error) throw error;
              }
              setView("intro");
              setSession(null);
              setOfflineId(null);
              localStorage.removeItem("becoming.last-account");
              setLastId(null);
            }}
          />
        </Suspense>
      ) : (
        <Landing
          onEnter={() => {
            if (session) {
              setLocal(false);
              setView("workspace");
            } else setLogin(true);
          }}
        />
      )}
      {(login || recovery) && (
        <LoginDialog
          recovery={recovery}
          onClose={close}
          onSuccess={() => {
            setLogin(false);
            setRecovery(false);
            sessionStorage.removeItem("becoming.recovery-flow");
            history.replaceState(null, "", location.pathname);
            setLocal(false);
            setOfflineId(null);
            setView("workspace");
          }}
          onLocal={() => {
            setLocal(true);
            setOfflineId(null);
            setLogin(false);
            setView("workspace");
          }}
          onOffline={
            lastId && !session
              ? () => {
                  setLocal(false);
                  setOfflineId(lastId);
                  setLogin(false);
                  setView("workspace");
                }
              : undefined
          }
        />
      )}
    </>
  );
}
