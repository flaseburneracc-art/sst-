import { useState } from "react";
import { toast } from "sonner";
import { Droplets } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useUi } from "@/context/UiContext";
import { apiError } from "@/lib/api";

export default function AuthDialog() {
  const { login, register } = useAuth();
  const { t } = useSettings();
  const ui = useUi();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
        toast.success(t("welcome_back"));
      } else {
        await register(name, email, password);
        toast.success(t("welcome_back"));
      }
      ui.setAuthOpen(false);
      setPassword("");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={ui.authOpen} onOpenChange={ui.setAuthOpen}>
      <DialogContent className="glass-strong sm:max-w-md border-0 rounded-[2rem]" data-testid="auth-dialog">
        <DialogHeader>
          <div className="h-12 w-12 rounded-2xl bg-primary/15 text-primary grid place-items-center mb-3">
            <Droplets size={22} />
          </div>
          <DialogTitle className="font-display font-black text-3xl tracking-tighter">
            {mode === "login" ? t("auth_login_title") : t("auth_register_title")}
          </DialogTitle>
        </DialogHeader>

        <button
          data-testid="google-login-button"
          type="button"
          onClick={() => {
            // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
            const redirectUrl = window.location.origin + "/";
            window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
          }}
          className="w-full py-3.5 rounded-full glass font-extrabold inline-flex items-center justify-center gap-3 hover:bg-black/5 dark:hover:bg-white/10 hover:scale-[1.02] active:scale-95 transition-transform duration-300"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.98 11.98 0 0 0 12 0 11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"/></svg>
          {t("continue_google")}
        </button>
        <div className="flex items-center gap-4 my-5">
          <span className="flex-1 h-px bg-black/10 dark:bg-white/10" />
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">or</span>
          <span className="flex-1 h-px bg-black/10 dark:bg-white/10" />
        </div>
        <form onSubmit={submit} className="space-y-4 mt-2">
          {mode === "register" && (
            <Input
              data-testid="auth-name-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("name")}
              required
              className="h-13 py-3.5 rounded-2xl glass border-0 font-semibold"
            />
          )}
          <Input
            data-testid="auth-email-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("email")}
            required
            className="h-13 py-3.5 rounded-2xl glass border-0 font-semibold"
          />
          <Input
            data-testid="auth-password-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("password")}
            required
            minLength={6}
            className="h-13 py-3.5 rounded-2xl glass border-0 font-semibold"
          />
          {error && (
            <p data-testid="auth-error" className="text-sm font-bold text-secondary">{error}</p>
          )}
          <button
            data-testid="auth-submit-button"
            type="submit"
            disabled={loading}
            className="w-full h-13 py-3.5 rounded-full bg-primary text-primary-foreground font-extrabold hover:scale-[1.02] active:scale-95 transition-transform duration-300 shadow-lg shadow-primary/25 disabled:opacity-60"
          >
            {loading ? "…" : mode === "login" ? t("sign_in") : t("create_account")}
          </button>
        </form>

        <button
          data-testid="auth-switch-mode"
          onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
          className="mt-4 text-sm font-bold text-primary hover:underline"
        >
          {mode === "login" ? t("need_account") : t("have_account")}
        </button>
      </DialogContent>
    </Dialog>
  );
}
