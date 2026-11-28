"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  {
    title: "Discover",
    text: "We learn how your business works, who will use the product and what it must do. You get a written scope and a fixed plan.",
  },
  {
    title: "Design",
    text: "Flows and screens become a clickable prototype. You test it with real people and we adjust before building.",
  },
  {
    title: "Build",
    text: "Two-week cycles, each ending with a working demo you can try. You see progress, not status reports.",
  },
  {
    title: "Launch & support",
    text: "We release, monitor and fix. After launch we stay on to add features as your business grows.",
  },
];

export default function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the list's top reaches 85% of the viewport, 1 when its bottom reaches 60%.
      const startY = vh * 0.85;
      const endY = vh * 0.6;
      const p = (startY - rect.top) / (startY - endY + rect.height);
      setProgress(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section className="section process" id="process" aria-labelledby="process-title">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title" id="process-title">
            How a project runs
          </h2>
          <p className="section-intro">
            The same four stages whether it is a six-week website or a year-long platform.
          </p>
        </div>

        <ol
          ref={ref}
          className="process-steps"
          style={{ "--progress": progress } as React.CSSProperties}
        >
          {steps.map((step, i) => (
            <li
              key={step.title}
              className={`process-step${progress >= (i + 0.35) / steps.length ? " is-reached" : ""}`}
            >
              <span className="process-number" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="process-title">{step.title}</h3>
              <p className="process-text">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
