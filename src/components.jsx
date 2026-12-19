import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck,
  Building2, CalendarCheck, Check, ChevronDown, Code2, Facebook, GraduationCap,
  Hotel, Menu, MessageCircle, MousePointerClick, Newspaper, PanelsTopLeft, Play, Share2,
  ShoppingBag, Sparkles, Utensils, X,
} from "lucide-react";
import { getMessage, localized } from "./i18n";
import { getEmbedUrl, getWhatsAppLink } from "./lib";

const iconMap = { Activity, Building2, CalendarCheck, Code2, GraduationCap, Hotel, MousePointerClick, Newspaper, PanelsTopLeft, ShoppingBag, Utensils };
export const t = (language, key) => getMessage(language, key);
export const tr = (value, language) => localized(value, language);
export const imageUrl = (id, width = 900) => id?.startsWith("http")
  ? id
  : `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

const serviceTagTranslations = {
  "Custom design": ["Custom design", "طراحی سفارشی", "ځانګړی ډیزاین"],
  "SEO ready": ["SEO ready", "آماده برای SEO", "SEO ته چمتو"],
  "Lead forms": ["Lead forms", "فرم جذب مشتری", "د پېرودونکو فورمې"],
  "Secure checkout": ["Secure checkout", "پرداخت امن", "خوندي تادیه"],
  Inventory: ["Inventory", "مدیریت موجودی", "زېرمتون"],
  Payments: ["Payments", "پرداخت‌ها", "تادیې"],
  "Online booking": ["Online booking", "رزرو آنلاین", "آنلاین ریزرف"],
  "Treatment pages": ["Treatment pages", "صفحه‌های درمان", "د درملنې پاڼې"],
  Maps: ["Maps", "نقشه‌ها", "نقشې"],
  "Digital menu": ["Digital menu", "منوی دیجیتالی", "ډیجیټلي مېنو"],
  Reservations: ["Reservations", "رزرو میز", "مېز ریزرف"],
  Delivery: ["Delivery", "تحویل سفارش", "سپارنه"],
  "Room gallery": ["Room gallery", "گالری اتاق‌ها", "د خونو انځوریزه ټولګه"],
  Booking: ["Booking", "رزرو", "ریزرف"],
  "Local discovery": ["Local discovery", "پیدا شدن در محل", "په سیمه کې موندنه"],
  "Property search": ["Property search", "جستجوی ملکیت", "د ملکیت لټون"],
  "Lead capture": ["Lead capture", "دریافت درخواست", "د غوښتنو ترلاسه کول"],
  "Course pages": ["Course pages", "صفحه‌های دوره", "د کورس پاڼې"],
  Enrolment: ["Enrolment", "ثبت‌نام", "نوم‌لیکنه"],
  Resources: ["Resources", "منابع", "سرچینې"],
  "Project gallery": ["Project gallery", "گالری پروژه‌ها", "د پروژو انځوریزه ټولګه"],
  "Personal brand": ["Personal brand", "برند شخصی", "شخصي برانډ"],
  Contact: ["Contact", "تماس", "اړیکه"],
  Categories: ["Categories", "دسته‌بندی‌ها", "ډلبندي"],
  Search: ["Search", "جستجو", "لټون"],
  Publishing: ["Publishing", "انتشار", "خپرول"],
  Availability: ["Availability", "زمان‌های خالی", "شته وختونه"],
  Reminders: ["Reminders", "یادآوری‌ها", "یادونې"],
  Enquiries: ["Enquiries", "درخواست‌ها", "غوښتنې"],
  "Campaign-ready": ["Campaign-ready", "آمادهٔ کمپین", "کمپاین ته چمتو"],
  Fast: ["Fast", "سریع", "چټک"],
  "Conversion-led": ["Conversion-led", "با تمرکز بر تبدیل", "د بدلون پر بنسټ"],
  "Custom workflows": ["Custom workflows", "روندهای کاری سفارشی", "ځانګړي کاري بهیرونه"],
  Integrations: ["Integrations", "یکپارچگی‌ها", "نښلونې"],
  Scalable: ["Scalable", "قابل گسترش", "د پراختیا وړ"],
};

export function Logo({ compact = false }) {
  return <Link className={`brand${compact ? " brand-compact" : ""}`} to="/" aria-label="WebPro Studio home">
    <span className="brand-mark"><span>W</span><i /></span>
    {!compact && <span className="brand-name">webpro<span>studio</span></span>}
  </Link>;
}

export function Button({ to, href, onClick, children, variant = "primary", className = "", type = "button", ...props }) {
  const content = <>{children}{variant === "primary" && <ArrowUpRight size={17} strokeWidth={1.8} />}</>;
  if (to) return <Link className={`button button-${variant} ${className}`} to={to} {...props}>{content}</Link>;
  if (href) return <a className={`button button-${variant} ${className}`} href={href} {...props}>{content}</a>;
  return <button className={`button button-${variant} ${className}`} onClick={onClick} type={type} {...props}>{content}</button>;
}

export function SectionHeading({ eyebrow, title, intro, align = "left" }) {
  return <div className={`section-heading align-${align}`}>
    {eyebrow && <span className="eyebrow"><i />{eyebrow}</span>}
    <h2>{title}</h2>
    {intro && <p>{intro}</p>}
  </div>;
}

export function Header({ language, setLanguage }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const lang = ["en", "fa", "ps"];
  const links = [
    ["#services", t(language, "navServices")], ["#work", t(language, "navWork")],
    ["#videos", t(language, "navVideos")], ["#pricing", t(language, "navPricing")], ["#contact", t(language, "navContact")],
  ];
  const linkTo = (hash) => location.pathname === "/" ? hash : `/${hash}`;
  return <header className="site-header">
    <div className="nav-wrap">
      <Logo />
      <nav className={`main-nav${open ? " nav-open" : ""}`} aria-label="Main navigation">
        {links.map(([href, label]) => <a href={linkTo(href)} key={href} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
      <div className="nav-actions">
        <label className="language-select">
          <span className="sr-only">Language</span>
          <select aria-label="Choose language" value={language} onChange={(event) => setLanguage(event.target.value)}>
            {lang.map((code) => <option value={code} key={code}>{code === "en" ? "EN" : code === "fa" ? "دری" : "پښتو"}</option>)}
          </select><ChevronDown size={13} />
        </label>
        <Link className="nav-cta" to="/#contact">{t(language, "getStarted")}<ArrowUpRight size={15} /></Link>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? t(language, "close") : t(language, "menu")} aria-expanded={open}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </div>
  </header>;
}

export function Footer({ language }) {
  return <footer className="site-footer">
    <div className="footer-main">
      <div className="footer-brand"><Logo /><p>{t(language, "footerTagline")}</p></div>
      <div className="footer-col"><span>{t(language, "footerExplore")}</span><a href="/#services">{t(language, "navServices")}</a><a href="/#work">{t(language, "navWork")}</a><Link to="/studio">{t(language, "navStudio")}</Link><a href="/#pricing">{t(language, "navPricing")}</a></div>
      <div className="footer-col"><span>{t(language, "footerConnect")}</span><a href="/#contact">{t(language, "navContact")}</a><a href="mailto:hello@webpro.studio">hello@webpro.studio</a><Link to="/admin">{t(language, "adminLink")}</Link></div>
      <div className="footer-news"><span className="eyebrow"><i />WEBPRO STUDIO</span><p>{t(language, "footerRights")}</p><a className="footer-up" href="#top" aria-label="Back to top"><ArrowUpRight size={18} /></a></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} WebPro Studio</span><span>{t(language, "footerRights")}</span><a href="#top">BACK TO TOP ↑</a></div>
  </footer>;
}

export function WhatsAppButton({ language, phone }) {
  return <a className="whatsapp-float" href={getWhatsAppLink(phone)} target="_blank" rel="noreferrer" aria-label={t(language, "whatsappUs")} title={t(language, "whatsappUs")}>
    <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 .6A15.3 15.3 0 0 0 2.8 23.7L.7 31.4l7.9-2.1A15.3 15.3 0 1 0 16 .6Zm0 27.8c-2.3 0-4.5-.6-6.4-1.8l-.5-.3-4.7 1.2 1.3-4.6-.3-.5A12.6 12.6 0 1 1 16 28.4Zm6.9-9.4c-.4-.2-2.3-1.1-2.7-1.2-.4-.1-.6-.2-.9.2-.3.4-1 1.2-1.2 1.4-.2.3-.5.3-.9.1-.4-.2-1.7-.6-3.2-2-1.2-1.1-2-2.4-2.2-2.8-.2-.4 0-.6.2-.8.2-.2.4-.5.6-.7.2-.2.3-.4.4-.7.1-.3 0-.5 0-.7-.1-.2-.9-2.1-1.2-2.9-.3-.7-.6-.6-.9-.6h-.8c-.3 0-.7.1-1.1.5-.4.4-1.4 1.4-1.4 3.3s1.5 3.8 1.7 4.1c.2.3 2.9 4.4 7 6.2 1 .4 1.7.7 2.3.8 1 .3 1.8.2 2.5.1.8-.1 2.3-.9 2.6-1.8.3-.9.3-1.7.2-1.8-.1-.2-.4-.3-.8-.5Z" /></svg>
  </a>;
}

export function ServiceCard({ service, language }) {
  const Icon = iconMap[service.icon] ?? Sparkles;
  return <motion.article className="service-card" whileHover={{ y: -7 }} transition={{ duration: 0.25 }}>
    <div className="service-image"><img src={imageUrl(service.image, 700)} alt={tr(service.title, language)} loading="lazy" /><div className="service-image-shade" /><span className="service-icon"><Icon size={20} strokeWidth={1.7} /></span><span className="service-number">{service.id.slice(0, 2).toUpperCase()}</span></div>
    <div className="service-copy"><h3>{tr(service.title, language)}</h3><p>{tr(service.desc, language)}</p><div className="service-tags">{service.tags.map((tag) => <span key={tag}>{tr(serviceTagTranslations[tag] || tag, language)}</span>)}</div><a className="text-link" href="/#contact">{t(language, "exploreService")} <ArrowUpRight size={15} /></a></div>
  </motion.article>;
}

export function ProjectCard({ project, language }) {
  return <motion.article className="project-card" whileHover={{ y: -5 }} transition={{ duration: 0.25 }}>
    <Link to={`/portfolio/${project.id}`} className={`project-visual tone-${project.tone}`} aria-label={`${t(language, "viewProject")}: ${tr(project.name, language)}`}>
      <img src={imageUrl(project.image, 960)} alt="" loading="lazy" />
      <span className="project-visual-overlay" />
      <div className="mock-browser"><div className="mock-top"><span /><span /><span /><i>✳ {tr(project.name, language)}</i><small>MENU&nbsp;&nbsp; ABOUT&nbsp;&nbsp; CONTACT</small></div><div className="mock-hero"><span>{tr(project.name, language)}</span><b>Designed for your next chapter.</b><i>DISCOVER MORE ↗</i></div></div>
      <span className="sample-badge"><span />{t(language, "sample")}</span>
      <span className="project-open"><ArrowUpRight size={20} /></span>
    </Link>
    <div className="project-meta"><div><span className="project-category">{tr(project.categoryLabel, language)}</span><h3>{tr(project.name, language)}</h3><p>{tr(project.desc, language)}</p></div><Link to={`/portfolio/${project.id}`} className="circle-arrow" aria-label={t(language, "viewProject")}><ArrowUpRight size={18} /></Link></div>
  </motion.article>;
}

export function VideoCard({ video, language, onPlay }) {
  const handleShare = (event) => {
    event.preventDefault();
    const url = `${window.location.origin}/#videos`;
    if (navigator.share) navigator.share({ title: tr(video.title, language), text: tr(video.desc, language), url }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url);
    else window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer");
  };
  return <article className="video-card">
    <button className="video-thumbnail" onClick={() => onPlay(video)} aria-label={`${t(language, "play")}: ${tr(video.title, language)}`}>
      <img src={video.image?.startsWith("http") ? video.image : imageUrl(video.image || "photo-1460925895917-afdab827c52f", 700)} alt="" loading="lazy" />
      <span className="video-thumbnail-gradient" /><span className="video-play"><Play size={19} fill="currentColor" /></span><span className="video-duration">{video.duration || "0:30"}</span><span className="video-sample-label">{t(language, "sample")}</span>
    </button>
    <div className="video-copy"><div><h3>{tr(video.title, language)}</h3><p>{tr(video.desc, language)}</p></div><div className="video-share-links"><a className="share-button" aria-label={`${t(language, "share")} Facebook`} title={`${t(language, "share")} Facebook`} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${window.location.origin}/#videos`)}`} target="_blank" rel="noreferrer"><Facebook size={14} /></a><a className="share-button" aria-label={`${t(language, "share")} WhatsApp`} title={`${t(language, "share")} WhatsApp`} href={`https://wa.me/?text=${encodeURIComponent(`${tr(video.title, language)} ${window.location.origin}/#videos`)}`} target="_blank" rel="noreferrer"><MessageCircle size={14} /></a><button className="share-button" aria-label={t(language, "share")} title={t(language, "share")} onClick={handleShare}><Share2 size={14} /></button></div></div>
  </article>;
}

export function VideoModal({ video, language, onClose }) {
  const src = getEmbedUrl(video?.url);
  return <AnimatePresence>{video && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
    <motion.div className="video-modal" initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }} onClick={(event) => event.stopPropagation()}>
      <button className="modal-close" onClick={onClose} aria-label={t(language, "close")}><X size={20} /></button>
      <div className="video-player">
        {src && /\.(mp4|webm|ogg)(\?.*)?$/i.test(src)
          ? <video src={src} controls autoPlay playsInline />
          : src ? <iframe src={`${src}${src.includes("?") ? "&" : "?"}autoplay=1`} title={tr(video.title, language)} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            : <div className="video-placeholder"><img src={video.image?.startsWith("http") ? video.image : imageUrl(video.image || "photo-1460925895917-afdab827c52f", 1200)} alt="" /><div><Play size={22} /><span>{t(language, "videoUnavailable")}</span></div></div>}
      </div>
      <div className="video-modal-copy"><span className="eyebrow"><i />{t(language, "sample")}</span><h3>{tr(video.title, language)}</h3><p>{tr(video.desc, language)}</p></div>
    </motion.div>
  </motion.div>}</AnimatePresence>;
}

export function BusinessOptions({ language }) {
  const business = t(language, "businessTypes");
  return business.map((item, index) => <option value={["Dental clinic", "Restaurant", "Online store", "Hotel", "Real estate", "Company", "Educational center", "Other"][index]} key={index}>{item}</option>);
}

export { ArrowDown, ArrowLeft, ArrowRight, BadgeCheck, Check, ChevronDown, Menu, Sparkles, useNavigate, NavLink };
