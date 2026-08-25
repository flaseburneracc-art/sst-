import { useEffect, useState, useRef, Fragment } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, Snowflake, Heart, Plus, Truck, MapPin, CheckCircle2, Camera, Phone, User } from "lucide-react";
import { toast } from "sonner";
import { api, apiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useUi } from "@/context/UiContext";
import { useCart } from "@/context/CartContext";

const TRACK = [
  { icon: Package, key: "track1" },
  { icon: Truck, key: "track2" },
  { icon: MapPin, key: "track3" },
  { icon: CheckCircle2, key: "track4" },
];

function trackStep(o) {
  if (o.status !== "paid") return -1;
  const mins = (Date.now() - new Date(o.created_at).getTime()) / 60000;
  if (mins >= 30) return 3;
  if (mins >= 10) return 2;
  if (mins >= 2) return 1;
  return 0;
}

export default function Orders() {
  const { user, refresh } = useAuth();
  const { t, fmtPrice } = useSettings();
  const ui = useUi();
  const { pmap, wishlist, add, toggleWish } = useCart();
  const [orders, setOrders] = useState(null);
  const [subs, setSubs] = useState([]);
  const [phone, setPhone] = useState("");
  const avatarRef = useRef(null);

  useEffect(() => {
    if (user && user.phone) setPhone(user.phone);
  }, [user]);

  const uploadAvatar = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const fd = new FormData();
    fd.append("file", f);
    try {
      await api.post("/upload?purpose=avatar", fd);
      await refresh();
      toast.success(t("saved_ok"));
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      e.target.value = "";
    }
  };

  const savePhone = async () => {
    try {
      await api.put("/me/phone", { phone });
      await refresh();
      toast.success(t("saved_ok"));
    } catch (err) {
      toast.error(apiError(err));
    }
  };
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!user) return;
    api.get("/orders").then((r) => setOrders(r.data)).catch(() => setOrders([]));
    api.get("/subscriptions/mine").then((r) => setSubs(r.data)).catch(() => {});
  }, [user]);

  if (user === false) {
    return (
      <div className="min-h-[70vh] grid place-items-center px-6 pt-28" data-testid="orders-login-prompt">
        <div className="glass rounded-[2.5rem] p-12 text-center max-w-md">
          <p className="font-display font-black text-3xl tracking-tighter">{t("login_required")}</p>
          <button
            data-testid="orders-login-button"
            onClick={() => ui.setAuthOpen(true)}
            className="mt-8 h-13 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-extrabold hover:scale-105 active:scale-95 transition-transform duration-300"
          >
            {t("login")}
          </button>
        </div>
      </div>
    );
  }

  const activeSub = subs.find((s) => s.status === "active");

  return (
    <div className="min-h-screen pt-32 md:pt-40 pb-24 w-[min(880px,94vw)] mx-auto page-enter" data-testid="order-history-page">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-primary">{t("account_title")}</p>
        <h1 className="font-display font-black tracking-tighter text-4xl sm:text-5xl mt-3">{t("orders_title")}</h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="mt-10 glass rounded-[2rem] p-7 flex items-center gap-5"
        data-testid="club-status-card"
      >
        <span className={`h-12 w-12 rounded-2xl grid place-items-center shrink-0 ${activeSub ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
          <Snowflake size={22} />
        </span>
        <div>
          <p className="font-display font-extrabold text-lg">{t("club_status")}</p>
          <p className="text-sm font-semibold text-muted-foreground" data-testid="club-status-text">
            {activeSub ? t("club_active") : t("club_none")}
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className="mt-6 glass rounded-[2rem] p-7"
        data-testid="profile-card"
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <div className="flex items-center gap-4">
            {user && user.picture ? (
              <img src={user.picture} alt="" data-testid="profile-avatar" className="h-16 w-16 rounded-full object-cover border-2 border-primary/40" />
            ) : (
              <span className="h-16 w-16 rounded-full bg-primary/15 text-primary grid place-items-center">
                <User size={24} />
              </span>
            )}
            <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={uploadAvatar} data-testid="avatar-upload-input" />
            <button
              data-testid="avatar-upload-button"
              onClick={() => avatarRef.current?.click()}
              className="h-10 px-4 rounded-full glass text-xs font-extrabold inline-flex items-center gap-2 hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
            >
              <Camera size={13} /> {t("avatar_change")}
            </button>
          </div>
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <Phone size={15} className="text-muted-foreground shrink-0" />
            <input
              data-testid="phone-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("phone_label") + " · +919876543210"}
              className="flex-1 h-11 rounded-full glass px-5 text-sm font-semibold outline-none focus:ring-2 ring-primary/50 bg-transparent"
            />
            <button
              data-testid="phone-save-button"
              onClick={savePhone}
              className="h-11 px-5 rounded-full bg-primary text-primary-foreground text-xs font-extrabold hover:scale-105 active:scale-95 transition-transform duration-300"
            >
              {t("save")}
            </button>
          </div>
        </div>
      </motion.div>

      <div className="mt-12">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-secondary">{t("wishlist")}</p>
        {wishlist.length === 0 ? (
          <p className="mt-4 text-muted-foreground font-medium" data-testid="wishlist-empty">{t("wish_empty")}</p>
        ) : (
          <div className="mt-5 grid sm:grid-cols-2 gap-4" data-testid="wishlist-section">
            {wishlist.map((slug) => {
              const p = pmap[slug];
              if (!p) return null;
              return (
                <div key={slug} className="glass rounded-3xl p-4 flex items-center gap-4" data-testid={`wish-item-${slug}`}>
                  <Link to={`/product/${slug}`}>
                    <img src={p.image} alt={p.name} className="h-16 w-16 rounded-2xl object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-extrabold truncate">{p.name}</p>
                    <p className="text-sm font-bold text-primary">{fmtPrice(p.price)}</p>
                  </div>
                  <button
                    data-testid={`wish-add-${slug}`}
                    aria-label="add to cart"
                    onClick={() => { add(slug); toast.success(t("added")); }}
                    className="h-9 w-9 rounded-full bg-primary text-primary-foreground grid place-items-center hover:scale-110 active:scale-95 transition-transform duration-300"
                  >
                    <Plus size={15} strokeWidth={3} />
                  </button>
                  <button
                    data-testid={`wish-remove-${slug}`}
                    aria-label="remove from saved"
                    onClick={() => toggleWish(slug)}
                    className="h-9 w-9 rounded-full glass grid place-items-center text-secondary hover:scale-110 transition-transform duration-300"
                  >
                    <Heart size={15} className="fill-secondary" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-8 space-y-4">
        {orders === null ? (
          <p className="text-muted-foreground font-bold">…</p>
        ) : orders.length === 0 ? (
          <p className="glass rounded-[2rem] p-10 text-center text-muted-foreground font-medium" data-testid="orders-empty">
            {t("orders_empty")}
          </p>
        ) : (
          orders.map((o, i) => (
            <motion.div
              key={o.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.07 }}
              className="glass rounded-[2rem] p-6"
              data-testid={`order-row-${o.id}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-primary/15 text-primary grid place-items-center">
                    <Package size={18} />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      {t("ordered_on")} {new Date(o.created_at).toLocaleDateString()}
                    </p>
                    <p className="font-display font-extrabold">
                      {o.items.map((it) => `${it.name} ×${it.qty}`).join(" · ")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display font-black text-2xl">{fmtPrice(o.total)}</p>
                  <span
                    data-testid={`order-status-${o.id}`}
                    className={`inline-block mt-1 text-[10px] font-black uppercase tracking-widest rounded-full px-3 py-1 ${
                      o.status === "paid" ? "bg-primary/15 text-primary" : "bg-secondary/15 text-secondary"
                    }`}
                  >
                    {o.status === "paid" ? t("status_paid") : t("status_pending")}
                  </span>
                </div>
              </div>
              {trackStep(o) >= 0 ? (
                <div className="mt-5 pt-5 border-t border-black/5 dark:border-white/10" data-testid={`track-${o.id}`}>
                  <div className="flex items-center gap-1.5">
                    {TRACK.map((s, idx) => (
                      <Fragment key={s.key}>
                        <span
                          className={`h-9 w-9 rounded-full grid place-items-center shrink-0 transition-colors duration-500 ${
                            idx <= trackStep(o) ? "bg-primary text-primary-foreground" : "glass text-muted-foreground"
                          } ${idx === trackStep(o) && trackStep(o) < 3 ? "animate-pulse" : ""}`}
                        >
                          <s.icon size={15} />
                        </span>
                        {idx < TRACK.length - 1 && (
                          <span className={`flex-1 h-1 rounded-full transition-colors duration-500 ${idx < trackStep(o) ? "bg-primary" : "bg-black/10 dark:bg-white/10"}`} />
                        )}
                      </Fragment>
                    ))}
                  </div>
                  <div className="mt-2 flex justify-between text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                    {TRACK.map((s) => (
                      <span key={s.key}>{t(s.key)}</span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{t("awaiting_payment")}</p>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
