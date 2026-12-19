import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Check, ChevronDown, Play, Sparkles } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { defaultPrices, projects as baseProjects, services as baseServices, socialIdeas, videos as baseVideos } from "./data";
import { Button, BusinessOptions, ProjectCard, SectionHeading, ServiceCard, VideoCard, imageUrl, t, tr } from "./components";
import { saveInquiry, setStored, getWhatsAppLink } from "./lib";

export function Home({ language, content, openVideo }) {
  const [filter, setFilter] = useState(0);
  const [faqOpen, setFaqOpen] = useState(0);
  const [formState, setFormState] = useState({ status: "idle", message: "" });
  const projects = content.projects?.length ? content.projects : baseProjects;
  const services = content.services?.length ? content.services : baseServices;
  const videos = content.videos?.length ? content.videos : baseVideos;
  const prices = content.prices?.length ? content.prices : defaultPrices;
  const testimonials = content.testimonials?.length ? content.testimonials : t(language, "testimonials");
  const copyText = (key, fallbackKey) => tr(content.copy?.[key] ?? t(language, fallbackKey), language);
  const filters = t(language, "filters");
  const filteredProjects = filter === 0 ? projects : projects.filter((project) => project.category === ["", "ecommerce", "health", "food", "hospitality", "property", "business", "education"][filter]);

  async function submitInquiry(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    setFormState({ status: "sending", message: "" });
    try {
      await saveInquiry(values);
      setFormState({ status: "success", message: t(language, "inquirySuccess") });
      form.reset();
    } catch (error) {
      console.error("Unable to submit project enquiry", error);
      setFormState({ status: "error", message: t(language, "inquiryError") });
    }
  }

  return <main>
    <section className="hero-section" id="top">
      <div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
      <div className="hero-grid" />
      <div className="hero-content">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="eyebrow hero-eyebrow"><i />{t(language, "eyebrow")}<span className="eyebrow-line" /></div>
          <h1>{copyText("heroTitle", "heroTitle")}</h1>
          <p>{copyText("heroSubtitle", "heroSubtitle")}</p>
          <div className="hero-actions"><Button href="#contact">{copyText("heroCta", "heroCta")}</Button><a className="text-link hero-secondary" href="#work">{t(language, "viewWork")} <ArrowUpRight size={17} /></a></div>
          <div className="hero-proof"><span className="proof-avatars"><i>W</i><i>+</i><i>∞</i></span><span>{t(language, "trusted")}</span></div>
        </motion.div>
        <motion.div className="hero-art" initial={{ opacity: 0, scale: 0.94, x: 24 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.12 }}>
          <div className="hero-glow" />
          <div className="hero-window">
            <div className="window-bar"><div className="window-dots"><i /><i /><i /></div><div className="window-address">yourbusiness.com</div><span className="window-secure">● SECURE</span></div>
            <div className="window-page">
              <div className="window-nav"><span className="window-brand"><b>W.</b> STUDIO</span><span>STORY&nbsp;&nbsp;&nbsp; SERVICES&nbsp;&nbsp;&nbsp; CONTACT</span><i>↗</i></div>
              <div className="window-hero">
                <span>DESIGNED TO MAKE AN IMPACT</span><strong>Make your<br />next move<br /><em>matter.</em></strong><i>DISCOVER THE DIFFERENCE&nbsp; ↗</i>
              </div>
              <img src={imageUrl("photo-1519389950473-47ba0277781c", 900)} alt="A modern creative team working together" />
              <div className="window-stat"><b>01</b><span>YOUR DIGITAL<br />GROWTH STARTS HERE</span></div>
            </div>
          </div>
          <div className="hero-float hero-float-top"><span className="float-icon"><Sparkles size={16} /></span><span><b>Built for growth</b><small>Every detail has a purpose</small></span><i className="float-check"><Check size={14} /></i></div>
          <div className="hero-float hero-float-bottom"><span className="float-stat">+38%</span><span><b>More than a website</b><small>A smarter way to grow</small></span><ArrowUpRight size={16} /></div>
          <div className="hero-index"><span>01</span><i /><span>04</span></div>
        </motion.div>
      </div>
      <a href="#services" className="scroll-cue"><span>{t(language, "scroll")}</span><ArrowDown size={15} /></a>
      <div className="hero-bottom-line"><span>STRATEGY&nbsp;&nbsp; · &nbsp;&nbsp;DESIGN&nbsp;&nbsp; · &nbsp;&nbsp;DEVELOPMENT</span><span>BUILT WITH INTENTION&nbsp; ↗</span></div>
    </section>

    <section className="section services-section" id="services">
      <div className="section-topline"><span>01 / 06</span><span>WEB DESIGN & DEVELOPMENT</span></div>
      <SectionHeading eyebrow={t(language, "servicesEyebrow")} title={copyText("servicesTitle", "servicesTitle")} intro={copyText("servicesIntro", "servicesIntro")} />
      <div className="services-grid">{services.slice(0, 12).map((service) => <ServiceCard key={service.id} service={service} language={language} />)}</div>
      <div className="section-bottom-cta"><span>{t(language, "allServices")}</span><a href="#contact" className="circle-arrow" aria-label={t(language, "navContact")}><ArrowUpRight size={18} /></a></div>
    </section>

    <section className="section work-section" id="work">
      <div className="section-topline"><span>02 / 06</span><span>MADE TO MAKE YOU LOOK TWICE</span></div>
      <div className="work-heading-row"><SectionHeading eyebrow={t(language, "workEyebrow")} title={t(language, "workTitle")} intro={t(language, "workIntro")} /><div className="work-index"><b>06</b><span>CREATIVE<br />DIRECTIONS</span></div></div>
      <div className="filter-row" role="group" aria-label="Filter portfolio concepts">{filters.map((item, index) => <button key={item} className={filter === index ? "filter-chip active" : "filter-chip"} onClick={() => setFilter(index)}>{item}</button>)}</div>
      <div className="projects-grid">{filteredProjects.map((project) => <ProjectCard key={project.id} project={project} language={language} />)}</div>
      {!filteredProjects.length && <div className="empty-state">More concepts coming soon.</div>}
      <div className="section-bottom-cta"><span>{t(language, "allWork")}</span><Link to="/portfolio/saffron-market" className="circle-arrow" aria-label={t(language, "viewProject")}><ArrowUpRight size={18} /></Link></div>
    </section>

    <section className="process-section">
      <div className="process-backdrop" />
      <div className="section process-inner"><div className="section-topline"><span>03 / 06</span><span>MADE TO MOVE YOU FORWARD</span></div>
        <SectionHeading eyebrow={t(language, "processEyebrow")} title={t(language, "processTitle")} />
        <div className="process-grid">{t(language, "process").map(([number, title, copy], index) => <motion.article className="process-card" key={number} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }}><span className="process-num">{number}</span><div className="process-icon">{["⌕", "✳", "⌘", "↗"][index]}</div><h3>{title}</h3><p>{copy}</p><div className="process-rule" /></motion.article>)}</div>
      </div>
    </section>

    <section className="section video-section" id="videos">
      <div className="section-topline"><span>04 / 06</span><span>CAMPAIGNS BUILT TO TRAVEL</span></div>
      <SectionHeading eyebrow={t(language, "studioEyebrow")} title={t(language, "videoTitle")} intro={t(language, "videoIntro")} />
      <div className="video-grid">{videos.slice(0, 8).map((video) => <VideoCard key={video.id} video={video} language={language} onPlay={openVideo} />)}</div>
      <div className="video-note"><Sparkles size={15} />{t(language, "videoNotice")}</div>
      <div className="ad-studio-banner"><div className="studio-banner-orb" /><div className="studio-banner-icon"><Sparkles size={23} /></div><div><span className="eyebrow"><i />{t(language, "studioCardEyebrow")}</span><h3>{t(language, "studioCardTitle")}</h3><p>{t(language, "studioCardText")}</p></div><Button to="/studio" variant="outline">{t(language, "openStudio")}</Button></div>
    </section>

    <section className="social-section">
      <div className="section social-inner"><div className="section-topline"><span>05 / 06</span><span>IDEAS FOR EVERY FEED</span></div>
        <SectionHeading eyebrow={t(language, "socialEyebrow")} title={t(language, "socialTitle")} intro={t(language, "socialIntro")} />
        <div className="social-grid">{socialIdeas.map((idea) => <article className="social-card" key={idea.platform}><div className="social-card-head"><span className={`social-platform social-${idea.platform.toLowerCase().replace(/\s/g, "-")}`}>{idea.platform === "TikTok" ? "♪" : idea.platform === "Instagram" ? "◎" : idea.platform === "Facebook" ? "f" : "▶"}</span><span>{idea.platform}</span><ArrowUpRight size={16} /></div><h3>{tr(idea.headline, language)}</h3><p>{tr(idea.caption, language)}</p><div className="social-cta"><span>{tr(idea.cta, language)}</span></div><div className="social-tags">{tr(idea.tags, language)}</div></article>)}</div>
      </div>
    </section>

    <section className="section pricing-section" id="pricing">
      <div className="section-topline"><span>06 / 06</span><span>AN INVESTMENT IN WHAT'S NEXT</span></div>
      <SectionHeading eyebrow={t(language, "pricingEyebrow")} title={copyText("pricingTitle", "pricingTitle")} intro={copyText("pricingIntro", "pricingIntro")} align="center" />
      <div className="pricing-grid">{prices.map((plan, index) => <article className={`price-card${plan.popular ? " price-featured" : ""}`} key={plan.id}><div className="price-card-top"><span>{plan.name}</span>{plan.popular && <span className="popular-badge"><Sparkles size={12} /> MOST POPULAR</span>}</div><div className="price-value">{plan.price}<small>+</small></div><div className="price-note">{t(language, "examplePrice")}</div><div className="price-divider" /><ul>{plan.features.map((feature, featureIndex) => <li key={featureIndex}><Check size={15} />{tr(feature, language)}</li>)}</ul><Button href="#contact" variant={plan.popular ? "primary" : "outline"}>{t(language, "getPackage")}</Button></article>)}</div>
      <div className="pricing-bottom"><span>{t(language, "customScope")}</span><a href="#contact" className="text-link">{t(language, "askUs")} <ArrowUpRight size={16} /></a></div>
    </section>

    <section className="testimonial-section">
      <div className="section testimonial-inner"><div className="testimonial-head"><span className="eyebrow"><i />{t(language, "testimonialsEyebrow")}</span><h2>{t(language, "testimonialsTitle")}</h2><div className="testimonial-arrows"><button aria-label="Previous testimonials" onClick={(event) => event.currentTarget.parentElement.parentElement.parentElement.querySelector(".testimonial-grid").scrollBy({ left: -380, behavior: "smooth" })}>←</button><button aria-label="Next testimonials" onClick={(event) => event.currentTarget.parentElement.parentElement.parentElement.querySelector(".testimonial-grid").scrollBy({ left: 380, behavior: "smooth" })}>→</button></div></div><div className="testimonial-grid">{testimonials.map((item, index) => {const quote = Array.isArray(item.quote) ? tr(item.quote, language) : item.quote ?? item[0]; const author = item.name ?? item[1]; const role = item.role ?? item[2]; return <article className="testimonial-card" key={author}><div className="stars">★★★★★</div><p>{quote}</p><div className="testimonial-author"><span className="author-avatar">{author?.charAt(0) || "W"}</span><span><b>{author}</b><small>{role}</small></span><BadgeCheck size={17} /></div></article>;})}</div><span className="testimonial-caveat">Illustrative testimonials — replace with verified customer feedback before publication.</span></div>
    </section>

    <section className="section faq-section">
      <div className="faq-side"><span className="eyebrow"><i />{t(language, "faqEyebrow")}</span><h2>{t(language, "faqTitle")}</h2><p>Still have a question?<br /><a href="#contact" className="text-link">{t(language, "askUs")} <ArrowUpRight size={15} /></a></p><span className="faq-asterisk">✳</span></div>
      <div className="faq-list">{t(language, "faqs").map(([question, answer], index) => <article className={`faq-item${faqOpen === index ? " faq-expanded" : ""}`} key={question}><button onClick={() => setFaqOpen(faqOpen === index ? -1 : index)} aria-expanded={faqOpen === index}><span><i>0{index + 1}</i>{question}</span><ChevronDown size={19} /></button>{faqOpen === index && <p>{answer}</p>}</article>)}</div>
    </section>

    <section className="contact-section" id="contact">
      <div className="contact-glow" />
      <div className="section contact-inner"><div className="contact-copy"><span className="eyebrow"><i />{t(language, "contactEyebrow")}</span><h2>{copyText("contactTitle", "contactTitle")}</h2><p>{copyText("contactIntro", "contactIntro")}</p><div className="contact-direct"><span className="contact-direct-icon">↗</span><div><small>EMAIL US DIRECTLY</small><a href={`mailto:${content.contact?.email || "hello@webpro.studio"}`}>{content.contact?.email || "hello@webpro.studio"}</a></div></div><a className="button button-outline whatsapp-contact" href={getWhatsAppLink(content.contact?.whatsapp)} target="_blank" rel="noreferrer">{t(language, "whatsappUs")} <ArrowUpRight size={16} /></a><div className="contact-availability"><span /> AVAILABLE FOR SELECT PROJECTS</div></div>
        <form className="contact-form" onSubmit={submitInquiry}>
          <div className="form-two"><label>{t(language, "name")} *<input name="name" autoComplete="name" required placeholder={language === "en" ? "Jane Smith" : "نام و تخلص"} /></label><label>{t(language, "phone")} *<input name="phone" type="tel" autoComplete="tel" required placeholder="+93 700 000 000" /></label></div>
          <div className="form-two"><label>{t(language, "whatsapp")}<input name="whatsapp" type="tel" placeholder="+93 700 000 000" /></label><label>{t(language, "email")}<input name="email" type="email" autoComplete="email" placeholder="you@company.com" /></label></div>
          <div className="form-two"><label>{t(language, "businessType")}<select name="business_type" defaultValue=""><option value="">{t(language, "businessPlaceholder")}</option><BusinessOptions language={language} /></select></label><label>{t(language, "budget")}<select name="budget" defaultValue=""><option value="">{t(language, "chooseBudget")}</option>{t(language, "budgetRanges").map((range) => <option value={range} key={range}>{range}</option>)}</select></label></div>
          <label>{t(language, "requirements")} *<textarea name="requirements" required rows="3" placeholder={t(language, "requirementsPlaceholder")} /></label>
          <label>{t(language, "additional")}<textarea name="additional_info" rows="2" placeholder="…" /></label>
          <div className="form-submit-row"><Button type="submit" disabled={formState.status === "sending"}>{formState.status === "sending" ? t(language, "sending") : t(language, "sendRequest")}</Button><span>{t(language, "contactNote")}</span></div>
          {formState.message && <div role="status" className={`form-message ${formState.status}`}>{formState.message}</div>}
        </form>
      </div>
    </section>
  </main>;
}

export function ProjectPage({ language, content }) {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const allProjects = content.projects?.length ? content.projects : baseProjects;
  const project = allProjects.find((item) => item.id === projectId);
  if (!project) return <main className="not-found"><span className="eyebrow"><i />404 / NOT FOUND</span><h1>This concept has wandered off.</h1><Button to="/#work">Back to concepts</Button></main>;
  return <main className="project-detail">
    <div className="detail-top"><button className="text-link" onClick={() => navigate("/#work")}><ArrowRight size={16} />{t(language, "backWork")}</button><span className="sample-badge"><span />{t(language, "sample")}</span></div>
    <div className={`detail-hero tone-${project.tone}`}><img src={imageUrl(project.image, 1800)} alt="" /><div className="detail-overlay" /><div className="detail-mock-browser"><div className="mock-top"><span /><span /><span /><i>✳ {tr(project.name, language)}</i><small>MENU&nbsp;&nbsp; ABOUT&nbsp;&nbsp; CONTACT</small></div><div className="detail-mock-body"><span>{tr(project.categoryLabel, language)} / CREATIVE CONCEPT</span><h1>{tr(project.name, language)}</h1><p>{tr(project.desc, language)}</p><span className="detail-mock-cta">DISCOVER MORE ↗</span></div></div></div>
    <div className="detail-copy"><div><span className="eyebrow"><i />{tr(project.categoryLabel, language)}</span><h2>{tr(project.name, language)}</h2><p>{tr(project.desc, language)}</p></div><div className="detail-disclaimer"><span>{t(language, "sample")}</span><p>{t(language, "projectDiscl")}</p><Button href="/#contact">{t(language, "requestSimilar")}</Button></div></div>
    <section className="detail-next"><span className="eyebrow"><i />NEXT UP</span><h2>Make something<br /><em>meaningful.</em></h2><Button href="/#contact">{t(language, "heroCta")}</Button></section>
  </main>;
}

const promptTemplates = {
  en: {
    opener: "Create a polished {duration} promotional video for {businessName}, a {business} business.",
    scenes: "Structure: open with a visually arresting hook in the first 2 seconds; introduce the business and the customer need; show 2–3 authentic product, service or experience moments; end with a clear, friendly call to action.",
    creative: "Creative direction: {style}. Tailor the pacing and visual language to {platform}. Use an intentional colour palette, refined transitions, natural-looking lighting, confident composition and authentic details. Keep text overlays concise, legible and within platform-safe areas.",
    voice: "Voiceover and on-screen text: use clear, natural {language} that feels locally relevant, warm and trustworthy. Highlight one real customer benefit without inventing testimonials, statistics, awards or guarantees.",
    ending: "Finish with the business name, a memorable benefit and a simple next step. Deliver vertical 9:16, mobile-first, with captions, clean audio, an accessible text contrast and a strong first frame. Do not show fabricated reviews, brand marks or unsupported claims.",
  },
  fa: {
    opener: "یک ویدیوی تبلیغاتی حرفه‌ای به مدت {duration} برای {businessName}، یک کسب‌وکار {business} بسازید.",
    scenes: "ساختار: در ۲ ثانیهٔ نخست با تصویر چشم‌گیر توجه جلب کنید؛ کسب‌وکار و نیاز مشتری را معرفی کنید؛ ۲ تا ۳ صحنهٔ واقعی از محصول، خدمت یا تجربه نشان دهید؛ با دعوت روشن و صمیمی به اقدام پایان دهید.",
    creative: "جهت خلاقانه: {style}. ریتم و زبان بصری را برای {platform} تنظیم کنید. از رنگ‌بندی سنجیده، گذارهای نرم، نور طبیعی، ترکیب‌بندی حرفه‌ای و جزئیات واقعی استفاده کنید. نوشته‌های روی تصویر کوتاه و خوانا و در محدودهٔ امن پلتفرم باشند.",
    voice: "گویندگی و نوشتهٔ روی تصویر: از زبان روان و طبیعی {language} با حس محلی، صمیمی و قابل اعتماد استفاده کنید. یک مزیت واقعی را بگویید؛ نظر مشتری، آمار، جایزه یا تضمین ساختگی نسازید.",
    ending: "با نام کسب‌وکار، یک مزیت به‌یادماندنی و گام بعدی ساده پایان دهید. خروجی عمودی ۹:۱۶ و مناسب موبایل، همراه زیرنویس، صدای پاک، کنتراست خوانا و نمای آغازین قوی باشد. نظر ساختگی، نشان تجاری یا ادعای تاییدنشده نمایش ندهید.",
  },
  ps: {
    opener: "د {businessName}، د {business} سوداګرۍ لپاره د {duration} مسلکي تبلیغاتي ویډیو جوړه کړئ.",
    scenes: "جوړښت: په لومړیو ۲ ثانیو کې په پام‌رااړونکي انځور پاملرنه راواړوئ؛ سوداګري او د پېرودونکي اړتیا وروپېژنئ؛ د محصول، خدمت یا تجربې ۲–۳ رښتینې صحنې وښایئ؛ په روښانه او دوستانه بلنه پای ته ورسېږئ.",
    creative: "خلاقه لار: {style}. د {platform} لپاره چټکتیا او انځوریزه بڼه برابره کړئ. په سنجول شوو رنګونو، نرمو بدلونونو، طبیعي رڼا او باوري جزئیاتو کار وکړئ. پر انځور لیکل لنډ، روښانه او د پلاتفورم په خوندي برخه کې وساتئ.",
    voice: "غږ او پر انځور لیکنه: روښانه او طبیعي {language} وکاروئ چې سیمه‌ییزه، دوستانه او د باور وړ وي. یوه رښتینې ګټه بیان کړئ؛ جعلي نظرونه، شمېرې، جایزې یا ژمنې مه جوړوئ.",
    ending: "د سوداګرۍ په نوم، په یاد پاتې کېدونکې ګټې او ساده بل ګام پای ته ورسېږئ. عمودي ۹:۱۶ موبایل ویډیو، له فرعي سرلیکونو، پاک غږ، روښانه لیک او پیاوړې لومړۍ صحنې سره چمتو کړئ. جعلي بیاکتنې، نښې یا ناتایید شوې ادعاوې مه ښکاره کوئ.",
  },
};

export function Studio({ language }) {
  const [form, setForm] = useState({ business: "", style: 0, videoLanguage: language, duration: 1, platform: 0, businessName: "", contact: "" });
  const [prompt, setPrompt] = useState("");
  const [copied, setCopied] = useState(false);
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const generate = (event) => {
    event.preventDefault();
    const dict = promptTemplates[form.videoLanguage] || promptTemplates.en;
    const businessLabel = t(form.videoLanguage, "businessTypes")[["Dental clinic", "Restaurant", "Online store", "Hotel", "Real estate", "Company", "Educational center", "Other business"].indexOf(form.business)] || form.business;
    const replacements = {
      businessName: form.businessName || "your business",
      business: businessLabel,
      duration: t(form.videoLanguage, "durations")[Number(form.duration)],
      style: t(form.videoLanguage, "styles")[Number(form.style)],
      platform: t(form.videoLanguage, "platforms")[Number(form.platform)],
      language: ({ en: "English", fa: "Dari", ps: "Pashto" })[form.videoLanguage],
    };
    const result = Object.values(dict).map((line) => line.replace(/\{(\w+)\}/g, (_, key) => replacements[key])).join("\n\n");
    setPrompt(`${result}${form.contact ? `\n\nContact detail to include (only if you choose): ${form.contact}` : ""}`);
    setCopied(false);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); window.setTimeout(() => setCopied(false), 2000); }
    catch (error) { console.error("Unable to copy the generated prompt", error); }
  };
  const values = { style: t(language, "styles"), videoLanguage: ["English", "دری", "پښتو"], duration: t(language, "durations"), platform: t(language, "platforms") };
  return <main className="studio-page">
    <div className="studio-hero"><div className="studio-hero-grid" /><div className="section studio-hero-inner"><span className="eyebrow"><i />CREATIVE TOOL / 01</span><h1>{t(language, "studioTitle")}</h1><p>{t(language, "studioIntro")}</p><div className="studio-hero-pills"><span><Sparkles size={13} /> PROMPT GENERATOR</span><span>✳&nbsp; NO VIDEO API REQUIRED</span></div></div></div>
    <div className="section studio-layout">
      <form className="studio-form" onSubmit={generate}>
        <div className="studio-form-heading"><span className="form-step">01</span><div><span className="eyebrow"><i />BUILD YOUR BRIEF</span><h2>Set the scene.</h2></div></div>
        <div className="studio-form-grid">
          <label>{t(language, "businessLabel")}<select required value={form.business} onChange={update("business")}><option value="">{t(language, "selectBusiness")}</option><BusinessOptions language={language} /></select></label>
          <label>{t(language, "businessNameLabel")}<input value={form.businessName} onChange={update("businessName")} placeholder="e.g. Northstar Dental" maxLength="80" /></label>
          <label>{t(language, "styleLabel")}<select value={form.style} onChange={update("style")}>{values.style.map((item, index) => <option value={index} key={item}>{item}</option>)}</select></label>
          <label>{t(language, "languageLabel")}<select value={form.videoLanguage} onChange={update("videoLanguage")}>{["en", "fa", "ps"].map((item, index) => <option value={item} key={item}>{values.videoLanguage[index]}</option>)}</select></label>
          <label>{t(language, "durationLabel")}<select value={form.duration} onChange={update("duration")}>{values.duration.map((item, index) => <option value={index} key={item}>{item}</option>)}</select></label>
          <label>{t(language, "platformLabel")}<select value={form.platform} onChange={update("platform")}>{values.platform.map((item, index) => <option value={index} key={item}>{item}</option>)}</select></label>
          <label className="studio-full">{t(language, "contactLabel")}<input value={form.contact} onChange={update("contact")} placeholder="+93 700 000 000 or your website" maxLength="120" /></label>
        </div>
        <div className="studio-form-footer"><span><BadgeCheck size={16} /> Generated locally. Your selections stay in this browser.</span><button className="button button-primary" type="submit">{t(language, "generatePrompt")}<Sparkles size={16} /></button></div>
      </form>
      <aside className={`prompt-preview${prompt ? " has-prompt" : ""}`}><div className="prompt-window-top"><span><i /><i /><i /></span><span>WEBPRO / CREATIVE BRIEF</span><span>LOCAL</span></div>{prompt ? <><div className="prompt-result-head"><span className="eyebrow"><i />{t(language, "promptTitle")}</span><button className="copy-button" onClick={copy}><span>{copied ? t(language, "copied") : t(language, "copyPrompt")}</span>{copied ? <Check size={15} /> : <Sparkles size={15} />}</button></div><pre className="prompt-text">{prompt}</pre><div className="prompt-disclaimer">{t(language, "promptDisclaimer")}</div></> : <div className="prompt-empty"><div className="prompt-empty-icon"><Sparkles size={24} /></div><span>YOUR CREATIVE BRIEF</span><p>Complete the details, then generate a tailored video prompt.</p><div className="prompt-empty-line" /></div>}</aside>
    </div>
    <div className="section studio-footnote"><span><i>✳</i> TEXT-ONLY TOOL</span><p>This studio does not create, render or claim to generate video. Use the generated brief with your preferred video production workflow.</p></div>
  </main>;
}

