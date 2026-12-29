import { useEffect, useRef, useState } from "react";
import App from "../../app/App";
import { KEY, parseState } from "../../lib/storage";
import type { AppState } from "../../types";
import { ConflictError, parseCache, SyncEngine } from "./engine";
import type { Cache } from "./engine";
import { remoteStore } from "./remote";
function exportData(data: AppState) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "becoming-device-backup.json";
  a.click();
  URL.revokeObjectURL(url);
}
export default function CloudWorkspace({
  userId,
  onHome,
  onSignOut,
}: {
  userId: string;
  onHome: () => void;
  onSignOut: () => Promise<void>;
}) {
  const key = `becoming.cloud.v1.${userId}`;
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return { cache: raw ? parseCache(raw) : null, error: "" };
    } catch {
      return {
        cache: null,
        error:
          "Cihaz önbelleği okunamadı. Sunucu verisi yüklenene kadar bu kayıt korunur.",
      };
    }
  });
  const [cache, setCache] = useState<Cache | null>(initial.cache);
  const [message, setMessage] = useState(initial.error);
  const [status, setStatus] = useState("Bağlanıyor…");
  const [ready, setReady] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [legacy, setLegacy] = useState<AppState | null>(null);
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  const started = useRef(false);
  const operation = useRef(false);
  const engineRef = useRef<SyncEngine | null>(null);
  if (!engineRef.current)
    engineRef.current = new SyncEngine(
      initial.cache,
      remoteStore(userId),
      (c) => {
        if (!mounted.current) return;
        setCache({ ...c });
        try {
          localStorage.setItem(key, JSON.stringify(c));
        } catch {
          setMessage("Cihaz yedeği kaydedilemedi. JSON yedeği indir.");
        }
      },
    );
  const engine = engineRef.current;
  async function sync() {
    if (operation.current || legacy) return;
    operation.current = true;
    setBusy(true);
    try {
      const result = await engine.refresh();
      if (!mounted.current) return;
      setConflict(result === "conflict");
      setReady(true);
      if (result === "conflict") {
        setStatus("Sürüm çakışması");
        return;
      }
      if (!initial.cache && engine.cache.revision === 0 && !started.current) {
        started.current = true;
        try {
          const old = localStorage.getItem(KEY);
          if (
            old &&
            JSON.stringify(parseState(old)) !==
              JSON.stringify(engine.cache.data)
          ) {
            setLegacy(parseState(old));
            // This is a newly-created empty cache, not the legacy source.
            // Avoid bypassing the migration choice when the page reloads.
            localStorage.removeItem(key);
            setStatus("İlk aktarım seçimini bekliyor");
            return;
          }
        } catch {
          setMessage(
            "Eski yerel kayıt okunamadı. JSON yedeğin varsa panelden içe aktarabilirsin.",
          );
        }
      }
      await engine.save();
      if (mounted.current) setStatus(engine.cache.dirty ? 'Cihazda kayıtlı · eşitleme bekliyor' : 'Bulutla eşitlendi');
    } catch (e) {
      if (!mounted.current) return;
      setReady(!!initial.cache || engine.cache.dirty);
      setConflict(engine.blocked);
      setStatus(
        e instanceof ConflictError
          ? "Sürüm çakışması"
          : "Çevrimdışı / bağlantı hatası",
      );
      setMessage(
        e instanceof ConflictError
          ? e.message
          : "Sunucuya ulaşılamadı. Kaydedilmemiş değişiklikler bu cihazda korunur; bağlantıyı ve Supabase kurulumunu kontrol et.",
      );
    } finally {
      operation.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  const syncRef = useRef(sync);
  syncRef.current = sync;
  useEffect(() => {
    mounted.current = true;
    void syncRef.current();
    const refresh = () => {
      if (!document.hidden) void syncRef.current();
    };
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    const interval = setInterval(refresh, 30000);
    return () => {
      mounted.current = false;
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(interval);
    };
  }, []);
  useEffect(() => {
    if (!cache?.dirty || !ready || legacy || conflict) return;
    const id = setTimeout(async () => {
      try {
        setStatus("Eşitleniyor…");
        await engine.save();
        if (mounted.current)
          setStatus(
            engine.cache.dirty ? "Cihazda bekliyor" : "Bulutla eşitlendi",
          );
      } catch (e) {
        if (!mounted.current) return;
        setConflict(engine.blocked);
        setStatus(
          e instanceof ConflictError
            ? "Sürüm çakışması"
            : "Cihazda kayıtlı · bulut bekliyor",
        );
        setMessage(
          e instanceof ConflictError
            ? e.message
            : "Bulut kaydı tamamlanamadı. Değişiklikler cihazında bekliyor.",
        );
      }
    }, 700);
    return () => clearTimeout(id);
  }, [cache, ready, legacy, conflict, engine]);
  const update = (fn: (s: AppState) => AppState) => {
    setMessage("");
    engine.edit(fn);
    setStatus("Cihazda kayıtlı · eşitleme bekliyor");
  };
  return (
    <>
      <div className="account-toolbar">
        <div>
          <span role="status">{status}</span>
          <button onClick={() => void sync()} disabled={busy || !!legacy}>
            Eşitle
          </button>
        </div>
        <div>
          <button onClick={onHome}>Tanıtım</button>
          <button
            onClick={async () => {
              if (
                engine.cache.dirty &&
                !window.confirm(
                  "Bu cihazda buluta gönderilmemiş değişiklikler var. Cihaz yedeği korunacak. Yine de çıkılsın mı?",
                )
              )
                return;
              try {
                await onSignOut();
              } catch {
                setMessage(
                  "Çıkış yapılamadı. Bağlantıyı kontrol edip yeniden dene.",
                );
              }
            }}
          >
            Çıkış yap
          </button>
        </div>
      </div>
      {message && (
        <div className="sync-warning" role="alert">
          <p>{message}</p>
          <button onClick={() => exportData(engine.cache.data)}>
            Cihaz yedeğini indir
          </button>
        </div>
      )}
      {legacy && (
        <section className="sync-warning">
          <h2>Önceki yolculuğunu taşıyalım mı?</h2>
          <p>
            Bu tarayıcıda eski yerel kayıtların var. Bunları hesabına göndermeyi
            seçebilir veya boş bir hesapla başlayabilirsin. Eski yerel kayıt
            silinmez.
          </p>
          <button
            onClick={() => {
              engine.edit(() => legacy);
              setLegacy(null);
            }}
          >
            Yerel verimi hesabıma aktar
          </button>
          <button onClick={() => setLegacy(null)}>Boş hesapla başla</button>
        </section>
      )}
      {conflict && (
        <section className="sync-warning" role="alert">
          <h2>İki cihaz, iki farklı sürüm.</h2>
          <p>
            Başka bir cihazda daha yeni kayıt var. Önce bu cihazın yedeğini
            indirebilirsin. Yerel sürümü seçmek sunucudaki sürümün yerini alır;
            otomatik birleştirme yapılmaz.
          </p>
          <button onClick={() => exportData(engine.cache.data)}>
            Cihaz yedeğini indir
          </button>
          <button
            onClick={() => {
              engine.useRemote();
              setConflict(false);
              setMessage("");
              setStatus("Sunucu sürümü yüklendi");
            }}
          >
            Sunucu sürümünü kullan
          </button>
          <button
            onClick={() => {
              if (
                window.confirm(
                  "Bu cihazdaki veriler sunucudaki sürümün yerini alsın mı?",
                )
              ) {
                engine.keepLocal();
                setConflict(false);
                setMessage("");
              }
            }}
          >
            Bu cihazdaki sürümü gönder
          </button>
        </section>
      )}
      {ready && cache && !legacy && !conflict ? (
        <App state={cache.data} update={update} />
      ) : (
        !legacy &&
        !conflict && (
          <section className="sync-loader">
            <h1>Kişisel alanın hazırlanıyor.</h1>
            <p>Verilerini yüklemek için bağlantı bekleniyor.</p>
            <button onClick={() => void sync()} disabled={busy}>
              Yeniden dene
            </button>
          </section>
        )
      )}
    </>
  );
}
