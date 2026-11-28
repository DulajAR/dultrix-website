import { navItems, site } from "@/config/site";

export function Footer() {
  return (
    <footer className="site-footer on-dark">
      <div className="container footer-inner">
        <p className="footer-brand">
          <span className="footer-wordmark">Dultrix</span>
          <span className="footer-sub">Technologies</span>
        </p>
        <ul className="footer-links">
          {navItems.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
          <li>
            <a href="#contact">Contact</a>
          </li>
          {site.socials.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <ul className="footer-contact">
          <li>
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </li>
          <li>
            <a href={`tel:${site.phone.tel}`}>{site.phone.display}</a>
          </li>
          <li>{site.location}</li>
        </ul>
        <p className="footer-copy">© {new Date().getFullYear()} {site.name}</p>
      </div>
    </footer>
  );
}

export default Footer;
