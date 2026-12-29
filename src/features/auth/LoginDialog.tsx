import { useEffect, useRef, useState } from "react";
import { Leaf, X } from "lucide-react";
import { supabase } from "../../lib/supabase";
export default function LoginDialog({
  onClose,
  onSuccess,
  recovery = false,
  onLocal,
  onOffline,
}: {
  onClose: () => void;
  onSuccess: () => void;
  recovery?: boolean;
  onLocal: () => void;
  onOffline?: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reset, setReset] = useState(false);
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector<HTMLInputElement>("input")?.focus();
    const listener = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key === "Tab") {
        const elements = Array.from(
          dialog.current?.querySelectorAll<HTMLElement>(
            "button:not(:disabled),input:not(:disabled),a[href]",
          ) || [],
        );
        const first = elements[0],
          last = elements.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", listener);
    return () => {
      document.removeEventListener("keydown", listener);
      previous?.focus();
    };
  }, [onClose]);
  return (
    <div className="auth-overlay">
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        aria-describedby="login-description"
        className="auth-dialog"
      >
        <button
          className="close-dialog"
          aria-label="Giriş penceresini kapat"
          onClick={onClose}
        >
          <X size={19} />
        </button>
        <Leaf size={30} strokeWidth={1.2} />
        <p className="intro-kicker">SANA AİT BİR ALAN</p>
        <h2 id="login-title">
          {recovery
            ? "Yeni şifreni belirle."
            : reset
              ? "Şifreni yenile."
              : "Yolculuğuna dön."}
        </h2>
        <p id="login-description">
          Hedeflerin, notların ve küçük adımların burada. Hesabınla devam et.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!supabase) return;
            setBusy(true);
            setError("");
            setNotice("");
            try {
              if (recovery) {
                const { error } = await supabase.auth.updateUser({ password });
                if (error) throw error;
                setPassword("");
                onSuccess();
                return;
              }
              if (reset) {
                const { error } = await supabase.auth.resetPasswordForEmail(
                  email.trim(),
                  { redirectTo: `${window.location.origin}/?recovery=1` },
                );
                if (error) throw error;
                setNotice(
                  "Bu adres için uygunsa şifre yenileme bağlantısı gönderildi. E-postanı kontrol et.",
                );
                return;
              }
              const { error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
              });
              if (error) {
                setError(
                  "Giriş yapılamadı. E-posta ve şifreni kontrol et; bağlantın yoksa yeniden dene.",
                );
              } else {
                setPassword("");
                onSuccess();
              }
            } catch {
              setError(
                recovery
                  ? "Şifre güncellenemedi. Bağlantıyı ve şifre kurallarını kontrol et; bağlantı süresi dolduysa yeni yenileme e-postası iste."
                  : reset
                    ? "Yenileme e-postası gönderilemedi. Adresi, bağlantıyı ve e-posta ayarlarını kontrol edip yeniden dene."
                    : "Bağlantı kurulamadı. Lütfen yeniden dene.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          {!recovery && (
            <label className="field">
              <span>E-posta</span>
              <input
                required
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
              />
            </label>
          )}
          {!reset && (
            <label className="field">
              <span>Şifre</span>
              <input
                required
                type="password"
                autoComplete={recovery ? "new-password" : "current-password"}
                minLength={recovery ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
              />
            </label>
          )}
          <button
            className="primary"
            disabled={busy || !supabase}
            type="submit"
          >
            {busy
              ? "Bekleniyor…"
              : recovery
                ? "Yeni şifreyi kaydet"
                : reset
                  ? "Yenileme bağlantısı gönder"
                  : "Kişisel alanıma gir"}
          </button>
        </form>
        {!recovery && (
          <button
            disabled={busy}
            onClick={() => {
              setReset(!reset);
              setError("");
              setNotice("");
            }}
          >
            {reset ? "Girişe dön" : "Şifremi unuttum"}
          </button>
        )}
        {notice && <p role="status">{notice}</p>}
        {!supabase && (
          <p className="auth-message" role="status">
            Giriş henüz yapılandırılmadı. Supabase proje adresi ve
            yayınlanabilir anahtar eklendiğinde hesabınla giriş açılacak.
          </p>
        )}
        {error && (
          <p className="auth-message error" role="alert">
            {error}
          </p>
        )}
        <p className="auth-note">
          Burası kişisel bir alan. Yeni hesaplar yalnızca proje sahibi
          tarafından açılır. Hesap olmadan yerel alanını kullanabilirsin.
        </p>
        {!recovery && (
          <button onClick={onLocal}>Bu cihazda hesap olmadan devam et</button>
        )}
        {!recovery && onOffline && (
          <>
            <p>
              Çevrimdışı erişim bu tarayıcıdaki önceki hesabın kayıtlarını açar.
              Paylaşılan cihazlarda dikkat et.
            </p>
            <button onClick={onOffline}>Son hesabımı çevrimdışı aç</button>
          </>
        )}
      </div>
    </div>
  );
}
