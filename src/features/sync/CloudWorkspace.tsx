import { useEffect, useRef, useState } from "react";
import App from "../../app/App";
import { freshState, KEY, parseState } from "../../lib/storage";
import type { AppState } from "../../types";
import { ConflictError, parseCache, SyncEngine } from "./engine";
import type { Cache } from "./engine";
import { remoteStore } from "./remote";
import { changes } from "./merge";
import { archive, exportData, recoveryCopies } from "./recovery";
import type { RecoveryCopy } from "./recovery";

export default function CloudWorkspace({
  userId,
  email,
  cloud = true,
  onHome,
  onSignOut,
  onLogin,
}: {
  userId: string | null;
  email?: string;
  cloud?: boolean;
  onHome: () => void;
  onSignOut: () => Promise<void>;
  onLogin: () => void;
}) {
  const key = userId ? `becoming.cloud.v1.${userId}` : KEY;
  const owner = userId || "local";
  const enabled = !!userId && cloud;
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      const cache = raw
        ? userId
          ? parseCache(raw)
          : {
              data: parseState(raw),
              base: freshState(),
              revision: 0,
              dirty: true,
            }
        : null;
      return { cache: cache as Cache | null, raw, error: "" };
    } catch {
      return {
        cache: null,
        raw: localStorage.getItem(key),
        error:
          "Cihaz kaydı okunamadı. Kaydı değiştirmeden önce ham yedeği indirip onar.",
      };
    }
  });
  const [cache, setCache] = useState<Cache | null>(initial.cache);
  const [message, setMessage] = useState(initial.error);
  const [status, setStatus] = useState(
    initial.cache?.mergeConflict
      ? "Sürüm çakışması"
      : enabled
        ? "Bağlanıyor…"
        : "Yalnızca bu cihazda",
  );
  const [conflict, setConflict] = useState(!!initial.cache?.mergeConflict);
  const [busy, setBusy] = useState(false);
  const [copies, setCopies] = useState<RecoveryCopy[]>([]);
  const [legacy, setLegacy] = useState<AppState | null>(() => {
    if (
      !enabled ||
      !userId ||
      localStorage.getItem(`becoming.migrated.${userId}`)
    )
      return null;
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? parseState(raw) : null;
    } catch {
      return null;
    }
  });
  const mounted = useRef(true),
    operation = useRef(false),
    storageBlocked = useRef(!!initial.error);
  const lastRaw = useRef(initial.raw);
  const failures = useRef(0),
    nextRetry = useRef(0);
  const engineRef = useRef<SyncEngine | null>(null);
  if (!engineRef.current)
    engineRef.current = new SyncEngine(
      initial.cache,
      remoteStore(userId || ""),
      (c) => {
        if (!mounted.current) return;
        setCache({ ...c });
        try {
          if (
            storageBlocked.current ||
            localStorage.getItem(key) !== lastRaw.current
          ) {
            storageBlocked.current = true;
            throw new Error(
              "Başka bir sekme bu cihaz kaydını değiştirdi. Bu sürümü JSON olarak indirip sayfayı yenile.",
            );
          }
          const raw = JSON.stringify(userId ? c : c.data);
          localStorage.setItem(key, raw);
          lastRaw.current = raw;
        } catch (e) {
          storageBlocked.current = true;
          setMessage(
            e instanceof Error
              ? e.message
              : "Cihaz kaydı yazılamadı. JSON yedeği indir.",
          );
          throw e;
        }
      },
    );
  const engine = engineRef.current;
  async function backup(reason: string) {
    await archive(owner, reason, engine.cache.data);
    if (engine.conflict)
      await archive(owner, `${reason} · sunucu`, engine.conflict.data);
    setCopies(await recoveryCopies(owner));
  }
  async function sync(manual = false) {
    if (
      !enabled ||
      operation.current ||
      legacy ||
      storageBlocked.current ||
      engine.blocked ||
      (!manual && Date.now() < nextRetry.current)
    )
      return;
    operation.current = true;
    setBusy(true);
    setStatus("Eşitleniyor…");
    try {
      const result = await engine.refresh();
      if (!mounted.current) return;
      if (result === "conflict") {
        setConflict(true);
        setStatus("Sürüm çakışması");
        return;
      }
      await engine.save();
      failures.current = 0;
      nextRetry.current = 0;
      if (mounted.current) {
        setMessage("");
        setStatus(
          engine.cache.dirty
            ? "Cihazda kayıtlı · eşitleme bekliyor"
            : "Bulutla eşitlendi",
        );
      }
    } catch (e) {
      if (!mounted.current) return;
      failures.current++;
      nextRetry.current =
        Date.now() +
        Math.min(300000, 2000 * 2 ** Math.min(failures.current, 8));
      setConflict(engine.blocked);
      setStatus(
        engine.blocked
          ? "Sürüm çakışması"
          : "Cihazda kayıtlı · eşitleme bekliyor",
      );
      setMessage(
        e instanceof ConflictError
          ? e.message
          : `Eşitleme tamamlanamadı. Yerel kayıtlar korunur. ${e instanceof Error ? e.message : "Bağlantıyı ve Supabase kurulumunu kontrol et."}`,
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
    void recoveryCopies(owner)
      .then((c) => {
        if (mounted.current) setCopies(c);
      })
      .catch(() => {});
    void syncRef.current();
    const refresh = () => {
      if (!document.hidden) void syncRef.current();
    };
    const reconnect = () => {
      nextRetry.current = 0;
      refresh();
    };
    window.addEventListener("online", reconnect);
    document.addEventListener("visibilitychange", refresh);
    const interval = setInterval(refresh, 15000);
    return () => {
      mounted.current = false;
      window.removeEventListener("online", reconnect);
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(interval);
    };
  }, [owner]);
  useEffect(() => {
    if (!cache?.dirty || !enabled || legacy || conflict) return;
    const id = setTimeout(() => void syncRef.current(), 700);
    return () => clearTimeout(id);
  }, [cache, enabled, legacy, conflict]);
  const update = (fn: (s: AppState) => AppState) => {
    try {
      engine.edit(fn);
      setStatus(
        enabled ? "Cihazda kayıtlı · eşitleme bekliyor" : "Yalnızca bu cihazda",
      );
    } catch {
      /* Persistence error is visible and blocks cloud writes. Current data can be exported. */
    }
  };
  async function migrate(importLocal: boolean) {
    if (!legacy) return;
    setBusy(true);
    try {
      // Read latest cloud before deciding, including accounts with existing data.
      await engine.refresh();
      await backup("İlk giriş öncesi");
      await archive(owner, "Eski yerel kayıt", legacy);
      if (engine.blocked) throw new Error("Önce mevcut hesap çakışmasını çöz.");
      if (importLocal) {
        engine.importLocal(legacy);
        setConflict(engine.blocked);
      }
      localStorage.setItem(`becoming.migrated.${userId}`, "chosen");
      setLegacy(null);
      setMessage("");
    } catch {
      setMessage(
        "İlk aktarım tamamlanamadı. Yerel kaynak korunuyor; bağlantıyı ve yedekleme alanını kontrol et.",
      );
    } finally {
      setBusy(false);
    }
  }
  const pending = cache?.dirty
    ? cache.base
      ? Math.max(1, changes(cache.base, cache.data).pending.length)
      : 1
    : 0;
  const account = (
    <section aria-labelledby="account-title">
      <h2 id="account-title">Hesap & eşitleme</h2>
      <p>
        {email ||
          (userId ? "Bu cihazdaki hesap önbelleği" : "Yerel çalışma alanı")}
      </p>
      <p role="status">{status}</p>
      <p>
        Son başarılı eşitleme:{" "}
        {cache?.lastSync
          ? new Date(cache.lastSync).toLocaleString("tr-TR")
          : "Henüz yok"}{" "}
        · Bekleyen kayıt: {pending} · Silme: {cache?.deleted?.length || 0}
      </p>
      {message && <p role="alert">{message}</p>}
      <div className="actions">
        {enabled ? (
          <>
            <button
              onClick={() => void sync(true)}
              disabled={busy || !!legacy || conflict || storageBlocked.current}
            >
              Şimdi eşitle
            </button>
            <button onClick={() => void signOut()}>Çıkış yap</button>
          </>
        ) : (
          <button onClick={onLogin}>Hesabımla giriş yap</button>
        )}
        <button onClick={() => exportData(engine.cache.data)}>
          Cihaz yedeğini indir
        </button>
      </div>
      <p className="muted">
        Yerel kayıtlar ve kurtarma kopyaları bu tarayıcıda şifrelenmeden
        saklanır. Paylaşılan cihazlarda tarayıcı verilerini koru.
      </p>
      {copies.length > 0 && (
        <details>
          <summary>Kurtarma kopyaları ({copies.length})</summary>
          {copies.map((c) => (
            <p key={c.id}>
              <button
                onClick={() =>
                  exportData(
                    c.data,
                    `becoming-recovery-${c.createdAt.slice(0, 10)}.json`,
                  )
                }
              >
                {new Date(c.createdAt).toLocaleString("tr-TR")} · {c.reason} ·
                JSON indir
              </button>
            </p>
          ))}
        </details>
      )}
      <hr />
    </section>
  );
  async function signOut() {
    if (
      engine.cache.dirty &&
      !window.confirm(
        "Buluta gönderilmemiş değişiklikler bu cihazda korunacak. Çıkılsın mı?",
      )
    )
      return;
    try {
      await onSignOut();
    } catch {
      setMessage("Çıkış yapılamadı. Bağlantıyı kontrol edip yeniden dene.");
    }
  }
  return (
    <>
      <div className="account-toolbar">
        <div>
          <span role="status">{status}</span>
          {enabled && (
            <button
              onClick={() => void sync(true)}
              disabled={busy || !!legacy || conflict}
            >
              Eşitle
            </button>
          )}
        </div>
        <div>
          <button onClick={onHome}>Tanıtım</button>
          {enabled ? (
            <button onClick={() => void signOut()}>Çıkış yap</button>
          ) : (
            <button onClick={onLogin}>Giriş yap</button>
          )}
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
          <h2>Yerel verilerini bu hesaba taşıyalım mı?</h2>
          <p>
            Hesabındaki kayıtlarla bağımsız değişiklikler birleştirilir; aynı
            kayıttaki farklı değerleri sen seçersin. Önce iki sürümün kurtarma
            kopyası saklanır. Eski yerel kaynak silinmez.
          </p>
          <button disabled={busy} onClick={() => void migrate(true)}>
            Yerel verimi bu hesaba aktar
          </button>
          <button disabled={busy} onClick={() => void migrate(false)}>
            Hesabımdaki verilerle devam et
          </button>
          <button onClick={() => exportData(legacy)}>
            Eski yerel JSON yedeğini indir
          </button>
        </section>
      )}
      {conflict && (
        <section className="sync-warning" role="alert">
          <h2>İki cihaz aynı kaydı değiştirdi.</h2>
          <p>
            Bağımsız düzenlemeler korunur. Çakışan alanlarda hangi sürümün
            kullanılacağını seç. İki sürüm de önce kurtarma kopyasına
            kaydedilir.
          </p>
          <p>{engine.conflicts.join(", ")}</p>
          {(["remote", "local"] as const).map((prefer) => (
            <button
              key={prefer}
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await backup("Çakışma çözümü");
                  engine.resolve(prefer);
                  setConflict(false);
                  setMessage("");
                } catch {
                  setMessage(
                    "Kurtarma kopyası oluşturulamadı; seçim uygulanmadı. JSON yedeği indir.",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              {prefer === "remote"
                ? "Çakışan alanlarda sunucuyu kullan"
                : "Çakışan alanlarda bu cihazı kullan"}
            </button>
          ))}
        </section>
      )}
      {!legacy && !conflict && !initial.error && (
        <App
          state={cache?.data || engine.cache.data}
          update={update}
          account={account}
          beforeReplace={() => backup("İçe aktarma / sıfırlama öncesi")}
        />
      )}
      {initial.error && (
        <section className="sync-warning">
          <button
            onClick={() => {
              const a = document.createElement("a");
              a.href = URL.createObjectURL(
                new Blob([initial.raw || ""], { type: "application/json" }),
              );
              a.download = "becoming-unreadable-cache.json";
              a.click();
            }}
          >
            Ham cihaz kaydını indir
          </button>
        </section>
      )}
    </>
  );
}
