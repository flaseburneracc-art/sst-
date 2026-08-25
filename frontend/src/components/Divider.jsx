import { motion } from "framer-motion";

export default function Divider() {
  return (
    <div className="w-[min(1180px,94vw)] mx-auto" aria-hidden>
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="h-px origin-left bg-gradient-to-r from-transparent via-primary/60 to-transparent"
      />
    </div>
  );
}
