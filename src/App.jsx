import { createContext, useEffect, useMemo, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import AdminPage from "./AdminPage.jsx";
import { Footer, Header, VideoModal, WhatsAppButton } from "./components";
import { defaultCopy, defaultPrices, defaultTestimonials, projects, services, videos } from "./data";
import { Home, ProjectPage, Studio } from "./pages";
import { getStored, setStored, supabase, updatePageMeta } from "./lib";

const ContentContext = createContext(null);
export const useSiteContent = () => useContext(ContentContext);

function initialContent() {
  return {
    services: getStored("services", services),
    projects: getStored("projects", projects),
    prices: getStored("prices", defaultPrices),
    videos: getStored("videos", videos),
    testimonials: getStored("testimonials", defaultTestimonials),
    copy: getStored("copy", defaultCopy),
    contact: getStored("contact", { email: "hello@webpro.studio", phone: "", whatsapp: "" }),
  };
}

function PageMeta({ language, location }) {
  useEffect(() => {
    const titles = {
      en: { home: "WebPro Studio — Websites built for growth", studio: "AI Video Ad Studio — WebPro Studio", admin: "Studio Dashboard — WebPro Studio", project: "Sample project concept — WebPro Studio" },
      fa: { home: "وب‌پرو استودیو — وب‌سایت‌هایی برای رشد", studio: "استودیوی آگهی ویدیویی — وب‌پرو استودیو", admin: "پنل مدیریت — وب‌پرو استودیو", project: "نمونهٔ طراحی — وب‌پرو استودیو" },
      ps: { home: "وېب‌پرو سټوډیو — د ودې لپاره ویب‌پاڼې", studio: "د ویډیويي اعلان سټوډیو — وېب‌پرو", admin: "د سټوډیو مدیریت — وېب‌پرو", project: "د ډیزاین نمونه — وېب‌پرو سټوډیو" },
    };
    const key = location.pathname === "/studio" ? "studio" : location.pathname === "/admin" ? "admin" : location.pathname.startsWith("/portfolio/") ? "project" : "home";
    const descriptions = {
      en: "Professional websites, online stores and digital experiences designed to turn visitors into customers.",
      fa: "وب‌سایت‌های حرفه‌ای، فروشگاه‌های آنلاین و تجربه‌های دیجیتالی برای تبدیل بازدیدکننده به مشتری.",
      ps: "مسلکي ویب‌پاڼې، آنلاین پلورنځي او ډیجیټلي تجربې چې لیدونکي په پېرودونکو بدلوي.",
    };
    updatePageMeta(titles[language][key], descriptions[language]);
    document.documentElement.lang = language === "fa" ? "fa-AF" : language === "ps" ? "ps-AF" : "en";
    document.documentElement.dir = language === "en" ? "ltr" : "rtl";
  }, [language, location.pathname]);
  return null;
}

function AnimatedRoutes({ language, content, openVideo }) {
  const location = useLocation();
  return <AnimatePresence mode="wait">
    <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
      <Routes location={location}>
        <Route path="/" element={<Home language={language} content={content} openVideo={openVideo} />} />
        <Route path="/studio" element={<Studio language={language} />} />
        <Route path="/admin" element={<AdminPage language={language} content={content} saveContent={content.saveContent} />} />
        <Route path="/portfolio/:projectId" element={<ProjectPage language={language} content={content} />} />
        <Route path="*" element={<main className="not-found"><span className="eyebrow"><i />404 / NOT FOUND</span><h1>This page is not part of the plan.</h1><a className="button button-primary" href="/">Back to WebPro Studio</a></main>} />
      </Routes>
    </motion.div>
  </AnimatePresence>;
}

export default function App() {
  const location = useLocation();
  const [language, setLanguageState] = useState(() => localStorage.getItem("webpro.language") || "en");
  const [content, setContent] = useState(initialContent);
  const [activeVideo, setActiveVideo] = useState(null);
  const setLanguage = (next) => {
    setLanguageState(next);
    localStorage.setItem("webpro.language", next);
  };
  const saveContent = async (key, value) => {
    if (supabase) {
      const { error } = await supabase.from("site_content").upsert({ key, value, updated_at: new Date().toISOString() });
      if (error) throw error;
    }
    setStored(key, value);
    setContent((current) => ({ ...current, [key]: value }));
  };
  const contextValue = useMemo(() => ({ ...content, saveContent }), [content]);

  useEffect(() => {
    const existing = Number(getStored("visits", 0));
    setStored("visits", existing + 1);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.from("site_content").select("key,value").then(({ data, error }) => {
      if (error) { console.error("Unable to load public site content from Supabase", error); return; }
      if (active && data?.length) {
        const remote = Object.fromEntries(data.map((row) => [row.key, row.value]));
        setContent((current) => {
          const next = { ...current, ...remote };
          Object.entries(remote).forEach(([key, value]) => setStored(key, value));
          return next;
        });
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (location.hash) {
      const timer = window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 80);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    return undefined;
  }, [location.pathname, location.hash]);

  return <ContentContext.Provider value={contextValue}>
    <PageMeta language={language} location={location} />
    <Header language={language} setLanguage={setLanguage} />
    <AnimatedRoutes language={language} content={contextValue} openVideo={setActiveVideo} />
    <Footer language={language} />
    <WhatsAppButton language={language} phone={content.contact?.whatsapp} />
    <VideoModal video={activeVideo} language={language} onClose={() => setActiveVideo(null)} />
  </ContentContext.Provider>;
}
