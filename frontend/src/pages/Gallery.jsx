import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Images, Upload } from "lucide-react";
import { toast } from "sonner";
import { api, apiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";

export default function Gallery() {
  const { user } = useAuth();
  const { t } = useSettings();
  const [files, setFiles] = useState(null);
  const fileRef = useRef(null);
  const isAdmin = user && user.role === "admin";

  const load = () => api.get("/gallery").then((r) => setFiles(r.data)).catch(() => setFiles([]));
  useEffect(() => {
    load();
  }, []);

  const upload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const fd = new FormData();
    fd.append("file", f);
    try {
      await api.post("/upload?purpose=gallery", fd);
      toast.success(t("saved_ok"));
      load();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="min-h-screen pt-32 md:pt-40 pb-24 w-[min(1180px,94vw)] mx-auto page-enter" data-testid="gallery-page">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-primary inline-flex items-center gap-2">
            <Images size={13} /> {t("gallery_kicker")}
          </p>
          <h1 className="font-display font-black tracking-tighter text-4xl sm:text-5xl lg:text-6xl mt-4">{t("gallery_title")}</h1>
          <p className="mt-4 text-muted-foreground font-medium md:text-lg">{t("gallery_sub")}</p>
        </div>
        {isAdmin && (
          <>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={upload} data-testid="gallery-upload-input" />
            <button
              data-testid="gallery-upload-button"
              onClick={() => fileRef.current?.click()}
              className="h-13 px-7 py-3.5 rounded-full bg-primary text-primary-foreground font-extrabold inline-flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform duration-300 shadow-lg shadow-primary/30"
            >
              <Upload size={16} /> {t("upload")}
            </button>
          </>
        )}
      </motion.div>

      <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {files === null ? (
          <p className="text-muted-foreground font-bold">…</p>
        ) : files.length === 0 ? (
          <p className="glass rounded-[2rem] p-10 text-center text-muted-foreground font-medium sm:col-span-2 lg:col-span-3" data-testid="gallery-empty">
            {t("gallery_empty")}
          </p>
        ) : (
          files.map((f, i) => (
            <motion.figure
              key={f.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.06 }}
              className="glass rounded-[2rem] overflow-hidden group"
              data-testid={`gallery-item-${i}`}
            >
              <img
                src={`${process.env.REACT_APP_BACKEND_URL}/api/files/${f.storage_path}`}
                alt={f.original_filename || "omr gallery"}
                loading="lazy"
                className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </motion.figure>
          ))
        )}
      </div>
    </div>
  );
}
