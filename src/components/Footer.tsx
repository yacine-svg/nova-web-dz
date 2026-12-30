import { site } from "@/config/site";
import { whatsappLink } from "@/lib/whatsapp";
import { InstagramIcon, NovaMark, WhatsAppIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__panel">
        <p className="footer__title">Parlez-nous de votre projet</p>
        <div className="footer__links">
          <a className="btn btn--whatsapp" href={whatsappLink(site.whatsapp)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon />
            Écrire sur WhatsApp
          </a>
          <a className="btn btn--ondark" href={site.instagramUrl} target="_blank" rel="noopener noreferrer">
            <InstagramIcon />
            {site.instagramHandle}
          </a>
        </div>
        <div className="footer__base">
          <span className="footer__brand">
            <NovaMark size={26} />
            Nova Web Dz
          </span>
          <span>© {new Date().getFullYear()} Nova Web Dz, Algérie</span>
        </div>
      </div>
    </footer>
  );
}
