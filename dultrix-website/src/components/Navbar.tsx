"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { navItems } from "@/config/site";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollY.current;
      setIsScrolled(y > 8);

      if (y < 80) setIsHidden(false);
      else if (delta > 8) setIsHidden(true);
      else if (delta < -8) setIsHidden(false);

      lastScrollY.current = y;
    };

    lastScrollY.current = window.scrollY;
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const classes = [
    "site-header",
    isHidden && !menuOpen ? "is-hidden" : "",
    isScrolled || menuOpen ? "is-scrolled" : "",
    menuOpen ? "is-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={classes}>
      <nav className="container site-nav" aria-label="Primary">
        <a className="site-brand" href="#top" onClick={closeMenu} aria-label="Dultrix Technologies, back to top">
          <Image
            className="site-brand-logo"
            src="/assets/images/Dultrix_Technologies_logo_transparent.png"
            alt=""
            width={1499}
            height={372}
            priority
          />
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <div className="site-nav-panel" id="primary-navigation">
          <ul className="site-links">
            {navItems.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={closeMenu}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a className="btn btn-primary btn-small" href="#contact" onClick={closeMenu}>
            Start a project
          </a>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
