import { useSettings } from "@/context/SettingsContext";

export default function Footer() {
  const { t } = useSettings();
  const cols = [
    {
      title: t("footer_shop"),
      links: [
        { label: t("link_still"), href: "#shop", id: "footer-link-still" },
        { label: t("link_spark"), href: "#shop", id: "footer-link-spark" },
        { label: t("link_glacier"), href: "#shop", id: "footer-link-glacier" },
      ],
    },
    {
      title: t("footer_company"),
      links: [
        { label: t("link_manifesto"), href: "#manifesto", id: "footer-link-manifesto" },
        { label: t("link_source"), href: "#source", id: "footer-link-source" },
        { label: t("link_journal"), href: "#top", id: "footer-link-journal" },
        { label: t("gallery"), href: "/gallery", id: "footer-link-gallery" },
      ],
    },
    {
      title: t("footer_support"),
      links: [
        { label: t("link_contact"), href: "mailto:hello@omr.water", id: "footer-link-contact" },
        { label: t("link_shipping"), href: "#shop", id: "footer-link-shipping" },
        { label: t("link_faq"), href: "#manifesto", id: "footer-link-faq" },
      ],
    },
  ];

  return (
    <footer className="relative border-t border-black/5 dark:border-white/10 pt-24 pb-10 overflow-hidden" data-testid="site-footer">
      <div className="w-[min(1180px,94vw)] mx-auto">
        <div className="grid md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-12">
          <div>
            <a href="#top" className="font-display font-black text-3xl tracking-tighter">
              omr<span className="text-primary">.</span>
            </a>
            <p className="mt-4 text-muted-foreground font-medium max-w-xs leading-relaxed">{t("footer_tag")}</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground">{c.title}</p>
              <ul className="mt-5 space-y-3">
                {c.links.map((l) => (
                  <li key={l.id}>
                    <a
                      data-testid={l.id}
                      href={l.href}
                      className="font-bold hover:text-primary transition-colors duration-300"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div aria-hidden className="mt-20 font-display font-black tracking-tighter leading-[0.8] text-outline opacity-40 select-none text-[clamp(6rem,22vw,20rem)] text-center">
          omr
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-bold text-muted-foreground">
          <span data-testid="footer-rights">{t("footer_rights")}</span>
          <span>{t("footer_made")}</span>
        </div>
      </div>
    </footer>
  );
}
