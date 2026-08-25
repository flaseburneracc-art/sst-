import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Snowflake, Send, User, Paperclip, Volume2, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useSettings } from "@/context/SettingsContext";
import { useCart } from "@/context/CartContext";

const SUGGESTED = ["ask_q1", "ask_q2", "ask_q3", "ask_q4", "ask_q5", "ask_q6"];

const MODELS = [
  { id: "gpt-5.4-mini", label: "GPT mini" },
  { id: "gpt-5.4", label: "GPT" },
  { id: "claude-sonnet-4-6", label: "Claude Sonnet" },
  { id: "claude-haiku-4-5", label: "Claude Haiku" },
];

function Typewriter({ text }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i += 3;
      setN(i);
      if (i >= text.length) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [text]);
  return (
    <>
      {text.slice(0, n)}
      {n < text.length && <span className="text-primary animate-pulse">▍</span>}
    </>
  );
}

export default function AskOmri() {
  const { t, lang, fmtPrice } = useSettings();
  const { pmap, add } = useCart();
  const [sessionId] = useState(() => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())));
  const [model, setModel] = useState("gpt-5.4-mini");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [canSpeak, setCanSpeak] = useState(false);
  const [speaking, setSpeaking] = useState(-1);
  const bottomRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    api.get("/integrations/status").then((r) => setCanSpeak(!!r.data.elevenlabs)).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing]);

  const attach = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const fd = new FormData();
    fd.append("file", f);
    try {
      const { data } = await api.post("/upload?purpose=chat", fd);
      setAttachment({ url: `${process.env.REACT_APP_BACKEND_URL}/api/files/${data.path}`, name: f.name });
    } catch {
      toast.error(t("attach_error"));
    } finally {
      e.target.value = "";
    }
  };

  const speak = async (text, i) => {
    if (speaking >= 0) return;
    setSpeaking(i);
    try {
      const { data } = await api.post("/ask/speak", { text: text.slice(0, 900) });
      new Audio(data.audio).play();
    } catch {
      toast.error(t("ask_error"));
    } finally {
      setSpeaking(-1);
    }
  };

  const send = async (text) => {
    const q = (text || input).trim();
    if ((!q && !attachment) || typing) return;
    setInput("");
    const att = attachment;
    setAttachment(null);
    setMessages((m) => [...m, { role: "user", text: q || `[${att?.name}]`, attachment: att?.url }]);
    setTyping(true);
    try {
      const question = att ? `${q}\n[user attached a photo: ${att.name}]` : q;
      const { data } = await api.post("/ask", { question, session_id: sessionId, model, lang });
      setMessages((m) => [...m, { role: "omri", text: data.answer, suggest: data.suggest || [] }]);
    } catch {
      setMessages((m) => [...m, { role: "omri", text: t("ask_error"), suggest: [] }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 md:pt-40 pb-20 w-[min(880px,94vw)] mx-auto page-enter" data-testid="ask-page">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-primary inline-flex items-center gap-2 justify-center">
          <Snowflake size={13} /> {t("ask_kicker")}
        </p>
        <h1 className="font-display font-black tracking-tighter text-4xl sm:text-5xl lg:text-6xl mt-4">{t("ask_title")}</h1>
        <p className="mt-4 text-muted-foreground font-medium md:text-lg max-w-xl mx-auto">{t("ask_sub")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2" data-testid="model-picker">
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground self-center mr-1">{t("ask_models")}:</span>
          {MODELS.map((m) => (
            <button
              key={m.id}
              data-testid={`model-${m.id}`}
              onClick={() => setModel(m.id)}
              className={`h-8 px-4 rounded-full text-xs font-extrabold transition-all duration-300 ${
                model === m.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "glass hover:bg-black/5 dark:hover:bg-white/10"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="mt-10 glass rounded-[2.5rem] p-5 md:p-8 shadow-2xl shadow-black/10"
      >
        <div className="min-h-[280px] max-h-[52vh] overflow-y-auto space-y-4 pr-1" data-testid="ask-messages">
          {messages.length === 0 && !typing && (
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {SUGGESTED.map((k, i) => (
                <button
                  key={k}
                  data-testid={`ask-chip-${i + 1}`}
                  onClick={() => send(t(k))}
                  className="glass rounded-2xl px-5 py-4 text-left text-sm font-bold hover:bg-black/5 dark:hover:bg-white/10 hover:scale-[1.02] active:scale-95 transition-transform duration-300"
                >
                  {t(k)}
                </button>
              ))}
            </div>
          )}
          <AnimatePresence>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                data-testid={`ask-message-${i}`}
                className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}
              >
                {m.role === "omri" && (
                  <span className="h-9 w-9 rounded-full bg-primary/15 text-primary grid place-items-center shrink-0">
                    <Snowflake size={15} />
                  </span>
                )}
                <div className="max-w-[80%]">
                  <div
                    className={`rounded-3xl px-5 py-3.5 text-sm font-medium leading-relaxed ${
                      m.role === "user" ? "bg-primary text-primary-foreground rounded-br-md" : "glass rounded-bl-md"
                    }`}
                  >
                    {m.attachment && (
                      <img src={m.attachment} alt="attachment" className="rounded-2xl max-h-40 mb-2 object-cover" />
                    )}
                    {m.role === "omri" ? <Typewriter text={m.text} /> : m.text}
                  </div>
                  {m.role === "omri" && (
                    <div className="mt-2 flex flex-wrap gap-2 items-center">
                      {(m.suggest || []).map((slug) => {
                        const p = pmap[slug];
                        if (!p) return null;
                        return (
                          <button
                            key={slug}
                            data-testid={`ask-add-${slug}`}
                            onClick={() => { add(slug); toast.success(t("added")); }}
                            className="h-9 pl-4 pr-3 rounded-full bg-secondary text-secondary-foreground text-xs font-extrabold inline-flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-transform duration-300 shadow-md shadow-secondary/25"
                          >
                            {p.name} · {fmtPrice(p.price)} <Plus size={13} strokeWidth={3} />
                          </button>
                        );
                      })}
                      {canSpeak && (
                        <button
                          data-testid={`ask-speak-${i}`}
                          onClick={() => speak(m.text, i)}
                          className="h-9 w-9 rounded-full glass grid place-items-center hover:scale-110 active:scale-95 transition-transform duration-300"
                          aria-label={t("speak")}
                        >
                          {speaking === i ? <Loader2 size={14} className="animate-spin" /> : <Volume2 size={14} />}
                        </button>
                      )}
                    </div>
                  )}
                </div>
                {m.role === "user" && (
                  <span className="h-9 w-9 rounded-full glass grid place-items-center shrink-0">
                    <User size={15} />
                  </span>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {typing && (
            <div className="flex gap-3 items-center" data-testid="ask-typing">
              <span className="h-9 w-9 rounded-full bg-primary/15 text-primary grid place-items-center">
                <Snowflake size={15} className="animate-spin" style={{ animationDuration: "3s" }} />
              </span>
              <span className="text-sm font-bold text-muted-foreground">{t("ask_typing")}</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {attachment && (
          <div className="mt-4 flex items-center gap-3 glass rounded-2xl p-2.5 w-fit" data-testid="attachment-preview">
            <img src={attachment.url} alt="" className="h-12 w-12 rounded-xl object-cover" />
            <span className="text-xs font-bold truncate max-w-[160px]">{attachment.name}</span>
            <button onClick={() => setAttachment(null)} className="h-7 w-7 rounded-full glass grid place-items-center" aria-label="remove attachment">
              <X size={12} />
            </button>
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="mt-5 flex gap-3">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={attach} data-testid="ask-attach-input" />
          <button
            type="button"
            data-testid="ask-attach-button"
            onClick={() => fileRef.current?.click()}
            className="h-14 w-14 rounded-full glass grid place-items-center hover:scale-105 active:scale-95 transition-transform duration-300 shrink-0"
            aria-label={t("attach_photo")}
          >
            <Paperclip size={17} />
          </button>
          <input
            data-testid="ask-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("ask_placeholder")}
            maxLength={500}
            className="flex-1 h-14 rounded-full glass px-6 text-sm font-semibold outline-none focus:ring-2 ring-primary/50 bg-transparent"
          />
          <button
            data-testid="ask-send-button"
            type="submit"
            disabled={typing || (!input.trim() && !attachment)}
            className="h-14 w-14 rounded-full bg-primary text-primary-foreground grid place-items-center hover:scale-105 active:scale-95 transition-transform duration-300 shadow-lg shadow-primary/30 disabled:opacity-50 disabled:pointer-events-none shrink-0"
            aria-label="send"
          >
            <Send size={18} />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
