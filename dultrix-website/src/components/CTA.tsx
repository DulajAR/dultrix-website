import { site } from "@/config/site";
import ContactForm from "./ContactForm";

export default function CTA() {
  return (
    <section className="section contact on-dark" id="contact" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <div className="contact-copy">
          <h2 className="section-title" id="contact-title">
            Have a project in mind?
          </h2>
          <p className="section-intro">
            Tell us what you want to build and where you are stuck. We will reply with questions and a rough plan,
            and there is no cost to talk.
          </p>

          <dl className="contact-details">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
              </dd>
            </div>
            <div>
              <dt>Call or WhatsApp</dt>
              <dd>
                <a href={`tel:${site.phone.tel}`}>{site.phone.display}</a>
                <a className="contact-whatsapp" href={site.whatsapp} target="_blank" rel="noopener noreferrer">
                  Chat on WhatsApp
                </a>
              </dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>{site.location}, working with clients everywhere</dd>
            </div>
            {site.socials.length > 0 && (
              <div>
                <dt>Follow</dt>
                <dd className="contact-socials">
                  {site.socials.map((s) => (
                    <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
