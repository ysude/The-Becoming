import { useEffect, useRef, useState } from "react";
import { Leaf, X } from "lucide-react";
import { supabase } from "../../lib/supabase";
export default function LoginDialog({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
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
        <h2 id="login-title">Yolculuğuna dön.</h2>
        <p id="login-description">
          Hedeflerin, notların ve küçük adımların burada. Hesabınla devam et.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!supabase) return;
            setBusy(true);
            setError("");
            try {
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
              setError("Bağlantı kurulamadı. Lütfen yeniden dene.");
            } finally {
              setBusy(false);
            }
          }}
        >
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
          <label className="field">
            <span>Şifre</span>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
            />
          </label>
          <button
            className="primary"
            disabled={busy || !supabase}
            type="submit"
          >
            {busy ? "Giriş yapılıyor…" : "Kişisel alanıma gir"}
          </button>
        </form>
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
          tarafından açılır. Şifreni unuttuysan proje yöneticisinin Supabase
          üzerinden sıfırlama göndermesi gerekir.
        </p>
      </div>
    </div>
  );
}
