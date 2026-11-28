"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { site } from "@/config/site";
import { Icon } from "./Icons";

const links = [
  { label: "Home", href: "#top" },
  { label: "Services", href: "#services" },
  { label: "Industries", href: "#industries" },
  { label: "Our work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "FAQ", href: "#faq" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <div className="d2-topbar">
        <div className="container d2-topbar-inner">
          <a href={`tel:${site.phone.tel}`}>
            <Icon name="phone" className="d2-ico-sm" />
            {site.phone.display}
          </a>
          <a href={`mailto:${site.contactEmail}`} className="d2-hide-sm">
            <Icon name="mail" className="d2-ico-sm" />
            {site.contactEmail}
          </a>
          <span className="d2-hide-md">
            <Icon name="pin" className="d2-ico-sm" />
            {site.location}
          </span>
          <a className="d2-topbar-wa" href={site.whatsapp} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" className="d2-ico-sm" />
            WhatsApp us
          </a>
        </div>
      </div>

      <header className={`d2-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
        <nav className="container d2-nav" aria-label="Primary">
          <a href="#top" className="d2-brand" onClick={close} aria-label="Dultrix Technologies, back to top">
            <Image
              src="/assets/images/Dultrix_Technologies_logo_transparent.png"
              alt=""
              width={1499}
              height={372}
              priority
            />
          </a>

          <button
            type="button"
            className="d2-burger"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="d2-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>

          <div className="d2-menu" id="d2-menu">
            <ul>
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={close}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href="#contact" className="d2-btn d2-btn-green" onClick={close}>
              Get a free quote
            </a>
          </div>
        </nav>
      </header>
    </>
  );
}
