import Image from "next/image";
import { site } from "@/config/site";

const principles = [
  {
    title: "You talk to the builders",
    text: "The founder and the developers writing your code are on your calls. Nothing gets lost between a salesperson and a developer.",
  },
  {
    title: "Working software, often",
    text: "Every two weeks you can click through what was built and tell us what to change.",
  },
  {
    title: "You own everything",
    text: "Source code, designs and accounts are yours from day one, documented so any team can pick them up.",
  },
];

export default function Studio() {
  return (
    <section className="section studio" id="studio" aria-labelledby="studio-title">
      <div className="container studio-grid">
        <figure className="studio-photo">
          <Image
            src="/assets/images/Dultrix_Technologies_Hero.png"
            alt="The Dultrix Technologies team working together at the studio"
            width={1264}
            height={843}
            sizes="(max-width: 900px) 100vw, 55vw"
          />
        </figure>
        <div className="studio-copy">
          <h2 className="section-title" id="studio-title">
            A small team that stays with your product
          </h2>
          <p className="section-intro">
            We take on a few projects at a time so each one gets senior attention, from the first workshop to
            the hundredth release.
          </p>
          <p className="founder">
            <span className="founder-mark" aria-hidden="true" />
            <span>
              <strong>{site.founder.name}</strong>
              <span className="founder-role">
                {site.founder.role}, {site.location}
              </span>
            </span>
          </p>
          <dl className="principles">
            {principles.map((p) => (
              <div key={p.title} className="principle">
                <dt>{p.title}</dt>
                <dd>{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
