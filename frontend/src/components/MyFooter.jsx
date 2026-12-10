import { Link } from "react-router-dom";
import {
  FaInstagram,
  FaLinkedin,
  FaWhatsapp,
  FaFacebookF,
  FaEnvelope,
  FaPaperPlane,
  FaMapMarkerAlt,
  FaPhone,
  FaHeart,
} from "react-icons/fa";
import { toast } from "react-toastify";
import appStoreIcon from "../assets/appstoreicon.svg";
import playStoreIcon from "../assets/playstoreicon.svg";
import logoIcon from "../assets/logo.jpg";

const MyFooter = () => {
  const handleSubscribe = (e) => {
    e.preventDefault();
    toast.success("Thanks for subscribing!");
    e.target.reset();
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#081A31] text-slate-300 font-sans border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Column 1: Brand & Pune Contact */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img
                src={logoIcon}
                alt="Andes Laundry"
                className="h-9 w-9 rounded-xl object-contain bg-white p-0.5"
              />
              <span className="font-display text-2xl font-extrabold text-white tracking-[-0.03em]">
                Andes
              </span>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Doorstep laundry, steam press, and dry cleaning across Pune—collected on time, washed separately, and returned ready to wear.
            </p>

            <ul className="space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="text-slate-500 mt-1 shrink-0" />
                <span>
                  Lodha Supremus, Tower II, B-603, Wagle Industrial Estate, Thane West, Maharashtra 400604
                </span>
              </li>
              <li className="flex items-center gap-3">
                <FaPhone className="text-slate-500 shrink-0" />
                <a href="tel:+918626076578" className="hover:text-white transition-colors">
                  +91 86260 76578
                </a>
              </li>
              <li className="flex items-center gap-3">
                <FaEnvelope className="text-slate-500 shrink-0" />
                <a href="mailto:care@andes.co.in" className="hover:text-white transition-colors">
                  care@andes.co.in
                </a>
              </li>
            </ul>

            <div className="flex items-center gap-2.5 pt-1 flex-wrap">
              <a
                href="https://www.instagram.com/andes.now/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Andes on Instagram"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-[#0A6FD8] hover:text-white transition-colors"
              >
                <FaInstagram size={14} />
              </a>
              <a
                href="https://www.linkedin.com/company/andesnow/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Andes on LinkedIn"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-[#0A6FD8] hover:text-white transition-colors"
              >
                <FaLinkedin size={14} />
              </a>
              <a
                href="https://x.com/just_andes"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Andes on X"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-[#0A6FD8] hover:text-white transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/people/Andes-Laundry/61589305306868/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Andes on Facebook"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-[#0A6FD8] hover:text-white transition-colors"
              >
                <FaFacebookF size={13} />
              </a>
              <a
                href="https://wa.me/918626076578"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message Andes on WhatsApp"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-emerald-600 hover:text-white transition-colors"
              >
                <FaWhatsapp size={14} />
              </a>
            </div>
          </div>

          {/* Mobile 2-Col Side-by-Side Links Wrapper (preserves lg:col-span-2 on desktop) */}
          <div className="grid grid-cols-2 gap-6 sm:contents">
          {/* Column 2: Company */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-white font-bold text-sm mb-4">Company</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About us
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How it works
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  Services &amp; pricing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact us
                </Link>
              </li>
              <li>
                <a
                  href="https://docs.google.com/forms/d/e/1FAIpQLSfz3SVf8P3Wknst4ySpVrTamafRS1FldXWoWv5CtP1oAMCGHA/viewform?usp=sharing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Careers
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Support & Legal */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-white font-bold text-sm mb-4">Support</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/andes-assured" className="hover:text-white transition-colors">
                  Andes Assured
                </Link>
              </li>
              <li>
                <Link to="/download" className="hover:text-white transition-colors">
                  Download app
                </Link>
              </li>
              <li>
                <Link to="/other" className="hover:text-white transition-colors">
                  Terms &amp; damage policy
                </Link>
              </li>
              <li>
                <Link to="/privacypolicy" className="hover:text-white transition-colors">
                  Privacy policy
                </Link>
              </li>
            </ul>
          </div>
          </div>

          {/* Column 4: Newsletter & Official App Store Badges */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <h4 className="font-display text-white font-bold text-sm mb-2">Stay updated</h4>
              <p className="text-sm text-slate-400 mb-3.5">
                Occasional Pune offers and seasonal care tips.
              </p>
              <form className="flex" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="bg-white/[0.06] text-white px-4 py-2.5 rounded-l-xl w-full text-[16px] sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0A6FD8] border border-white/10 placeholder:text-slate-500"
                  required
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="bg-[#0A6FD8] text-white px-4 py-2.5 rounded-r-xl hover:bg-[#0859B0] transition-colors shrink-0"
                >
                  <FaPaperPlane size={12} />
                </button>
              </form>
            </div>

            <div>
              <h4 className="font-display text-white font-bold text-sm mb-3">Get the Andes app</h4>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="https://apps.apple.com/in/app/andes/id6747010488"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-black/80 hover:bg-black border border-white/15 text-white transition-all hover:-translate-y-0.5"
                >
                  <img src={appStoreIcon} alt="" className="w-6 h-6 rounded-md shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium">Download on the</span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">App Store</span>
                  </span>
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=com.andes.laundry"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-black/80 hover:bg-black border border-white/15 text-white transition-all hover:-translate-y-0.5"
                >
                  <img src={playStoreIcon} alt="" className="w-6 h-6 shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium uppercase">Get it on</span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">Google Play</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-[#051223]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400">
          <p>© {currentYear} ANDES Services Private Limited. All rights reserved.</p>
          <p>
            Made with <FaHeart className="inline text-rose-500 text-[10px] mx-0.5" /> in Pune, India
          </p>
        </div>
      </div>
    </footer>
  );
};

export default MyFooter;
