import { useParams, Link } from "react-router-dom";
import { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Heart, Camera } from "lucide-react";
import { toast } from "sonner";
import { api, apiError } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";
import { useAuth } from "@/context/AuthContext";

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, add, pt, wishlist, toggleWish } = useCart();
  const { t, fmtPrice } = useSettings();
  const { user } = useAuth();
  const imgRef = useRef(null);
  const p = products.find((x) => x.slug === slug);
  const isAdmin = user && user.role === "admin";

  const changeImage = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const fd = new FormData();
    fd.append("file", f);
    try {
      const { data } = await api.post("/upload?purpose=product", fd);
      await api.post(`/products/${slug}/image`, { path: data.path });
      toast.success(t("saved_ok"));
      window.location.reload();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      e.target.value = "";
    }
  };

  if (!p) {
    return <div className="min-h-screen pt-40 text-center text-muted-foreground font-bold">…</div>;
  }

  const minerals = Object.entries(p.minerals || {});
  const maxVal = Math.max(...minerals.map(([, v]) => parseFloat(v) || 0), 1);

  return (
    <div className="pt-28 md:pt-40 pb-24 w-[min(1180px,94vw)] mx-auto page-enter-right" data-testid="product-detail-page">
      <Link
        to="/"
        data-testid="back-to-shop"
        className="inline-flex items-center gap-2 text-sm font-extrabold text-muted-foreground hover:text-primary transition-colors duration-300"
      >
        <ArrowLeft size={15} /> {t("back_to_shop")}
      </Link>

      <div className="mt-8 grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="lg:sticky lg:top-32"
        >
          <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="relative">
            <div className="absolute inset-0 rounded-[3rem] bg-primary/25 blur-3xl scale-90 shimmer-slow" />
            <div className="relative glass rounded-[3rem] p-3 rotate-1">
              <img
                src={p.image}
                alt={p.name}
                data-testid="detail-image"
                className="rounded-[2.6rem] w-full aspect-[4/5] object-cover"
              />
              {isAdmin && (
                <>
                  <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={changeImage} data-testid="product-image-input" />
                  <button
                    data-testid="product-image-button"
                    onClick={() => imgRef.current?.click()}
                    className="absolute bottom-6 right-6 h-11 px-5 rounded-full glass-strong text-xs font-extrabold inline-flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform duration-300"
                  >
                    <Camera size={14} /> {t("change_image")}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-block glass-strong rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-widest">
            {pt(p.slug, "badge", p.badge)} · {p.size}
          </span>
          <h1 className="font-display font-black tracking-tighter text-5xl md:text-7xl mt-5 leading-[0.92]">{p.name}</h1>
          <p className="text-primary font-bold text-lg mt-3">{pt(p.slug, "tagline", p.tagline)}</p>
          <p className="mt-5 text-muted-foreground font-medium leading-relaxed md:text-lg">{pt(p.slug, "desc", p.desc)}</p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <span className="font-display font-black text-5xl" data-testid="detail-price">{fmtPrice(p.price)}</span>
            <button
              data-testid="detail-add-to-cart"
              onClick={() => { add(p.slug); toast.success(t("added")); }}
              className="h-14 px-8 rounded-full bg-primary text-primary-foreground font-extrabold inline-flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform duration-300 shadow-xl shadow-primary/30"
            >
              {t("add_to_cart")} <Plus size={17} strokeWidth={3} />
            </button>
            <button
              data-testid="detail-wish"
              aria-label="save"
              onClick={async () => {
                const added = await toggleWish(p.slug);
                toast(added ? t("saved") : t("unsaved"));
              }}
              className="h-14 w-14 rounded-full glass grid place-items-center hover:scale-110 active:scale-95 transition-transform duration-300"
            >
              <Heart size={19} className={wishlist.includes(p.slug) ? "fill-secondary text-secondary" : ""} />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="glass rounded-3xl p-6">
              <p className="font-display font-black text-4xl text-gradient-cold">{p.ph}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{t("detail_ph")}</p>
            </div>
            <div className="glass rounded-3xl p-6">
              <p className="font-display font-black text-4xl text-gradient-cold">{p.tds}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{t("detail_tds")}</p>
            </div>
          </div>

          <div className="mt-6 glass rounded-[2rem] p-8" data-testid="mineral-breakdown">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground">{t("detail_minerals")}</p>
            <div className="mt-6 space-y-5">
              {minerals.map(([name, val], i) => (
                <div key={name}>
                  <div className="flex justify-between text-sm font-bold mb-2">
                    <span>{name}</span>
                    <span className="text-primary">{val}</span>
                  </div>
                  <div className="h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${Math.round(((parseFloat(val) || 0) / maxVal) * 100)}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 glass rounded-[2rem] p-8" data-testid="serving-ritual">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground">{t("detail_ritual")}</p>
            <ol className="mt-6 space-y-4">
              {(p.ritual || []).map((step, i) => (
                <li key={i} className="flex items-baseline gap-4">
                  <span className="font-display font-black text-2xl text-outline leading-none shrink-0">0{i + 1}</span>
                  <span className="font-semibold">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
