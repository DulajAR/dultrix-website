"use client";

import { useEffect } from "react";

/**
 * Fades in elements marked with data-reveal as they scroll into view.
 * Elements stay visible if JavaScript is off: hiding only starts once this runs.
 */
export default function Reveal() {
  useEffect(() => {
    const root = document.querySelector(".d2");
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }

    root.classList.add("d2-js");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
