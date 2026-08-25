import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";

export default function AuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { googleSession } = useAuth();
  const { t } = useSettings();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;
    const sessionId = location.hash.split("session_id=")[1]?.split("&")[0];
    googleSession(sessionId)
      .then(() => {
        toast.success(t("welcome_back"));
        navigate("/", { replace: true });
      })
      .catch(() => navigate("/", { replace: true }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen grid place-items-center" data-testid="auth-callback">
      <p className="font-display font-black text-3xl tracking-tighter text-gradient-cold">omr.</p>
    </div>
  );
}
