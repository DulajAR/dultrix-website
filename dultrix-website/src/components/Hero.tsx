import { Fragment } from "react";
import PixelField from "./PixelField";

const headline = "We build the software your business runs on.";

export default function Hero() {
  const words = headline.split(" ");

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-art" aria-hidden="true">
        <PixelField />
        <svg className="hero-mark" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polygon className="hero-mark-long" points="0,100 15,100 100,0 85,0" />
          <polygon className="hero-mark-short" points="14,8 29,8 82,88 67,88" />
        </svg>
      </div>

      <div className="container hero-inner">
        <h1 className="hero-title" id="hero-title" aria-label={headline}>
          {words.map((word, i) => (
            <Fragment key={i}>
              <span className="hero-word" aria-hidden="true">
                <span style={{ "--i": i } as React.CSSProperties}>{word}</span>
              </span>{" "}
            </Fragment>
          ))}
        </h1>

        <p className="hero-lede">
          Dultrix Technologies designs and builds web platforms, mobile apps and internal tools, from the first
          sketch to launch day and the updates that come after.
        </p>

        <div className="hero-actions">
          <a className="btn btn-primary" href="#contact">
            Start a project
          </a>
          <a className="btn btn-ghost" href="#work">
            See our work
          </a>
        </div>
      </div>
    </section>
  );
}
