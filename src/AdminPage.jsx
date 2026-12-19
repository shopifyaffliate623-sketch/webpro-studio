import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, BarChart3, BriefcaseBusiness, Check, CircleDollarSign, Clapperboard, FileText, Inbox, LogOut, MessageSquareQuote, Plus, Save, Settings2, ShieldAlert, Trash2, Type } from "lucide-react";
import { defaultCopy, defaultPrices } from "./data";
import { Button, imageUrl, t, tr } from "./components";
import { getStored, loadInquiries, setStored, supabase } from "./lib";

const tabs = [
  ["overview", "tabOverview", BarChart3], ["content", "editContent", Type], ["inquiries", "tabInquiries", Inbox], ["services", "navServices", BriefcaseBusiness],
  ["projects", "navWork", FileText], ["pricing", "tabPricing", CircleDollarSign], ["videos", "tabVideos", Clapperboard],
  ["testimonials", "tabTestimonials", MessageSquareQuote], ["contact", "tabContact", Settings2],
];
const contactDefaults = { email: "hello@webpro.studio", phone: "", whatsapp: "" };

function localizeField(value, language, nextValue) {
  if (!Array.isArray(value)) return nextValue;
  const index = { en: 0, fa: 1, ps: 2 }[language] ?? 0;
  const next = [...value];
  next[index] = nextValue;
  return next;
}

function LocalizedInput({ label, value, language, onChange, multiline = false }) {
  const current = Array.isArray(value) ? tr(value, language) : value ?? "";
  const Element = multiline ? "textarea" : "input";
  return <label className="admin-field">{label}<Element value={current} onChange={(event) => onChange(localizeField(value, language, event.target.value))} rows={multiline ? 3 : undefined} /></label>;
}

function LocalizedLines({ label, value, language, onChange }) {
  const entries = Array.isArray(value) ? value : [];
  const current = entries.map((line) => Array.isArray(line) ? tr(line, language) : line ?? "").join("\n");
  return <label className="admin-field">{label}<textarea rows="7" value={current} onChange={(event) => {
    const lines = event.target.value.split("\n");
    onChange(lines.map((line, index) => localizeField(entries[index], language, line)));
  }} /></label>;
}

export default function AdminPage({ language, content, saveContent }) {
  const [active, setActive] = useState("overview");
  const [inquiries, setInquiries] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const secure = Boolean(supabase);

  useEffect(() => {
    let activeEffect = true;
    if (secure) {
      supabase.auth.getSession().then(({ data, error: sessionError }) => {
        if (sessionError) setError(sessionError.message);
        if (activeEffect && data.session?.user.app_metadata?.role === "admin") setSession(data.session);
        if (activeEffect && data.session && data.session.user.app_metadata?.role !== "admin") setError("This account is not authorized as a studio administrator.");
      });
      const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        if (nextSession?.user.app_metadata?.role === "admin") setSession(nextSession);
        else setSession(null);
      });
      return () => { activeEffect = false; data.subscription.unsubscribe(); };
    }
    return () => { activeEffect = false; };
  }, [secure]);

  useEffect(() => {
    if (!session && secure) return;
    let alive = true;
    loadInquiries().then((rows) => { if (alive) setInquiries(rows); }).catch((loadError) => { console.error("Unable to load enquiries", loadError); if (alive) setError(loadError.message); });
    return () => { alive = false; };
  }, [session, secure]);

  const updateContent = async (key, value) => {
    setBusy(true); setError(""); setMessage("");
    try { await saveContent(key, value); setMessage(t(language, "saveChanges") + " ✓"); }
    catch (saveError) { setError(saveError.message || t(language, "genericError")); }
    finally { setBusy(false); }
  };

  async function signIn(event) {
    event.preventDefault();
    setBusy(true); setError("");
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) setError(authError.message);
    else if (data.user?.app_metadata?.role !== "admin") {
      await supabase.auth.signOut();
      setError("This account is not authorized as a studio administrator.");
    } else setSession(data.session);
    setBusy(false);
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
  }

  async function markHandled(item) {
    setError(""); setMessage("");
    try {
      if (supabase) {
        const { error: updateError } = await supabase.from("inquiries").update({ handled: !item.handled }).eq("id", item.id);
        if (updateError) throw updateError;
      } else {
        const next = inquiries.map((row) => row.id === item.id ? { ...row, handled: !row.handled } : row);
        setStored("inquiries", next);
      }
      setInquiries((rows) => rows.map((row) => row.id === item.id ? { ...row, handled: !row.handled } : row));
    } catch (updateError) { setError(updateError.message || t(language, "genericError")); }
  }

  const prices = content.prices ?? defaultPrices;
  const services = content.services ?? [];
  const projects = content.projects ?? [];
  const videos = content.videos ?? [];
  const testimonials = content.testimonials ?? [];
  const copy = content.copy ?? defaultCopy;
  const contact = { ...contactDefaults, ...(content.contact ?? {}) };
  const visits = getStored("visits", 0);

  if (secure && !session) return <main className="admin-login-page"><form className="admin-login-card" onSubmit={signIn}><div className="admin-lock-icon"><ShieldAlert size={25} /></div><span className="eyebrow"><i />SECURE ADMINISTRATION</span><h1>{t(language, "adminTitle")}</h1><p>Sign in with a Supabase account granted the admin role.</p><label className="admin-field">{t(language, "adminEmail")}<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label className="admin-field">{t(language, "password")}<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{error && <div className="admin-error" role="alert">{error}</div>}<button className="button button-primary" disabled={busy}>{t(language, "signIn")}<ArrowUpRight size={16} /></button><button type="button" className="admin-back-link" onClick={() => navigate("/")}>← {t(language, "home")}</button></form></main>;

  return <main className="admin-page"><aside className="admin-sidebar"><div className="admin-side-brand"><span className="brand-mark"><span>W</span><i /></span><span>WEBPRO<br /><b>ADMIN STUDIO</b></span></div><div className="admin-side-label">WORKSPACE</div><nav>{tabs.map(([id, label, Icon]) => <button key={id} className={active === id ? "active" : ""} onClick={() => setActive(id)}><Icon size={17} />{t(language, label)}{id === "inquiries" && <span className="sidebar-count">{inquiries.filter((row) => !row.handled).length}</span>}</button>)}</nav><div className="admin-side-bottom"><span className="admin-avatar">W</span><span><b>WebPro Studio</b><small>{secure ? t(language, "supabaseConfigured") : t(language, "localPreview")}</small></span><button aria-label={t(language, "signOut")} onClick={signOut}><LogOut size={17} /></button></div></aside>
    <div className="admin-main"><header className="admin-topbar"><div><span>WEBPRO STUDIO&nbsp; / &nbsp;ADMIN</span><h1>{t(language, tabs.find(([id]) => id === active)?.[1] || "tabOverview")}</h1></div><div className="admin-top-actions"><span className={`connection-status${secure ? " connected" : ""}`}><i />{secure ? t(language, "supabaseConfigured") : t(language, "localPreview")}</span><button onClick={signOut} aria-label={t(language, "logout")}><LogOut size={17} /></button></div></header>
      {!secure && <div className="admin-preview-warning"><ShieldAlert size={18} /><p><b>{t(language, "localPreview")}</b> — {t(language, "adminSetup")}</p></div>}
      {error && <div className="admin-error" role="alert">{error}</div>}{message && <div className="admin-success" role="status">{message}</div>}
      <div className="admin-content">
        {active === "overview" && <section><div className="admin-welcome"><div><span className="eyebrow"><i />YOUR DIGITAL WORKSPACE</span><h2>{t(language, "adminIntro")}</h2></div><span className="admin-today">{new Intl.DateTimeFormat(language === "fa" ? "fa-AF" : language === "ps" ? "ps-AF" : "en-US", { dateStyle: "long" }).format(new Date())}</span></div><div className="stats-grid">{[[Inbox, t(language, "totalInquiries"), inquiries.length, "All received"], [CircleDollarSign, t(language, "packages"), prices.length, "Available offers"], [Clapperboard, t(language, "videoAds"), videos.length, "Campaign concepts"], [BarChart3, t(language, "pageViews"), visits, "This browser"]].map(([Icon, label, value, note]) => <article className="stat-card" key={label}><div><Icon size={18} /><span>{label}</span></div><strong>{value}</strong><small>{note}</small></article>)}</div><div className="admin-panel"><div className="admin-panel-head"><h3>{t(language, "recentInquiries")}</h3><button onClick={() => setActive("inquiries")}>View all <ArrowUpRight size={14} /></button></div><InquiryList items={inquiries.slice(0, 5)} language={language} onHandle={markHandled} /></div></section>}

        {active === "content" && <ContentEditor copy={copy} language={language} onSave={(next) => updateContent("copy", next)} />}
        {active === "inquiries" && <section className="admin-panel"><div className="admin-panel-head"><div><h3>{t(language, "tabInquiries")}</h3><p>Submitted website and advertising requests</p></div><span className="admin-total">{inquiries.length} TOTAL</span></div><InquiryList items={inquiries} language={language} onHandle={markHandled} /></section>}

        {active === "services" && <ServiceManager services={services} language={language} onSave={(next) => updateContent("services", next)} />}

        {active === "projects" && <ProjectManager projects={projects} language={language} onSave={(next) => updateContent("projects", next)} />}
        {active === "pricing" && <section className="admin-panel"><div className="admin-panel-head"><div><h3>{t(language, "tabPricing")}</h3><p>These are editable example prices, not binding quotes.</p></div><button className="button button-primary admin-save" disabled={busy} onClick={() => updateContent("prices", getStored("prices", prices))}><Save size={15} />{t(language, "saveChanges")}</button></div><div className="admin-edit-grid">{prices.map((plan, index) => <article className="admin-item-card" key={plan.id}><span className="eyebrow"><i />PACKAGE {index + 1}</span><label className="admin-field">Package name<input value={plan.name} onChange={(event) => { const next = [...prices]; next[index] = { ...plan, name: event.target.value }; setStored("prices", next); }} /></label><label className="admin-field">{t(language, "priceLabel")}<input value={plan.price} onChange={(event) => { const next = [...prices]; next[index] = { ...plan, price: event.target.value }; setStored("prices", next); }} /></label><LocalizedLines label="Features (one per line)" value={plan.features} language={language} onChange={(features) => { const next = [...prices]; next[index] = { ...plan, features }; setStored("prices", next); }} /><label className="admin-check"><input type="checkbox" checked={Boolean(plan.popular)} onChange={(event) => { const next = [...prices]; next[index] = { ...plan, popular: event.target.checked }; setStored("prices", next); }} /> Highlight as popular</label></article>)}</div><button className="button button-primary admin-save bottom-save" disabled={busy} onClick={() => updateContent("prices", getStored("prices", prices))}><Save size={15} />{t(language, "saveChanges")}</button></section>}

        {active === "videos" && <VideoManager videos={videos} language={language} onSave={(next) => updateContent("videos", next)} />}
        {active === "testimonials" && <section className="admin-panel"><div className="admin-panel-head"><div><h3>{t(language, "tabTestimonials")}</h3><p>Publish verified customer feedback only. Current homepage quotes are illustrative.</p></div><button className="button button-primary admin-save" disabled={busy} onClick={() => updateContent("testimonials", getStored("testimonials", testimonials))}><Save size={15} />{t(language, "saveChanges")}</button></div><div className="admin-edit-grid">{testimonials.map((item, index) => <article className="admin-item-card" key={item.id ?? index}><span className="eyebrow"><i />QUOTE 0{index + 1}</span><LocalizedInput label={t(language, "testimonialQuote")} value={item.quote ?? item[0]} language={language} multiline onChange={(quote) => { const next = [...testimonials]; next[index] = { ...item, quote }; setStored("testimonials", next); }} /><label className="admin-field">{t(language, "testimonialName")}<input value={item.name ?? item[1] ?? ""} onChange={(event) => { const next = [...testimonials]; next[index] = { ...item, name: event.target.value }; setStored("testimonials", next); }} /></label><label className="admin-field">Role or company<input value={item.role ?? item[2] ?? ""} onChange={(event) => { const next = [...testimonials]; next[index] = { ...item, role: event.target.value }; setStored("testimonials", next); }} /></label></article>)}</div><button className="button button-primary admin-save bottom-save" disabled={busy} onClick={() => updateContent("testimonials", getStored("testimonials", testimonials))}><Save size={15} />{t(language, "saveChanges")}</button></section>}

        {active === "contact" && <section className="admin-panel admin-contact-panel"><div className="admin-panel-head"><div><h3>{t(language, "tabContact")}</h3><p>Update the public contact information shown on the website.</p></div></div><label className="admin-field">{t(language, "emailAddress")}<input value={contact.email} onChange={(event) => setStored("contact", { ...contact, email: event.target.value })} /></label><label className="admin-field">{t(language, "contactPhone")}<input value={contact.phone} onChange={(event) => setStored("contact", { ...contact, phone: event.target.value })} /></label><label className="admin-field">{t(language, "whatsappNumber")}<input value={contact.whatsapp} onChange={(event) => setStored("contact", { ...contact, whatsapp: event.target.value })} placeholder="International format, digits only" /></label><button className="button button-primary admin-save" disabled={busy} onClick={() => updateContent("contact", getStored("contact", contact))}><Save size={15} />{t(language, "saveChanges")}</button></section>}
      </div>
    </div>
  </main>;
}

function InquiryList({ items, language, onHandle }) {
  if (!items.length) return <div className="admin-empty"><Inbox size={24} /><span>{t(language, "noInquiries")}</span></div>;
  return <div className="inquiry-list">{items.map((item) => <article className={`inquiry-item${item.handled ? " is-handled" : ""}`} key={item.id}><div className="inquiry-avatar">{item.name?.charAt(0) || "?"}</div><div className="inquiry-main"><div className="inquiry-title"><b>{item.name}</b><span>{item.business_type || "Website enquiry"}</span><small>{new Date(item.created_at || Date.now()).toLocaleDateString()}</small></div><p>{item.requirements}</p><div className="inquiry-contact"><a href={`tel:${item.phone}`}>{item.phone}</a>{item.email && <a href={`mailto:${item.email}`}>{item.email}</a>}{item.budget && <span>{item.budget}</span>}</div></div><div className="inquiry-actions"><span className={`inquiry-status${item.handled ? " handled" : ""}`}><i />{t(language, item.handled ? "statusHandled" : "statusNew")}</span><button onClick={() => onHandle(item)} title={t(language, "markHandled")} aria-label={t(language, "markHandled")}><Check size={16} /></button></div></article>)}</div>;
}

function ContentEditor({ copy, language, onSave }) {
  const fields = [
    ["heroTitle", "contentHeroTitle"], ["heroSubtitle", "contentHeroSubtitle"], ["heroCta", "contentHeroCta"],
    ["servicesTitle", "contentServicesTitle"], ["servicesIntro", "contentServicesIntro"],
    ["pricingTitle", "contentPricingTitle"], ["pricingIntro", "contentPricingIntro"],
    ["contactTitle", "contentContactTitle"], ["contactIntro", "contentContactIntro"],
  ];
  const update = (key, value) => {
    const next = { ...getStored("copy", copy), [key]: value };
    setStored("copy", next);
  };
  return <section className="admin-panel"><div className="admin-panel-head"><div><h3>{t(language, "editContent")}</h3><p>{t(language, "contentHelp")}</p></div><button className="button button-primary admin-save" onClick={() => onSave(getStored("copy", copy))}><Save size={15} />{t(language, "saveChanges")}</button></div><div className="admin-edit-grid">{fields.map(([key, label]) => <article className="admin-item-card" key={key}><LocalizedInput label={t(language, label)} value={copy[key]} language={language} multiline={key.endsWith("Intro") || key === "heroTitle"} onChange={(value) => update(key, value)} /></article>)}</div><button className="button button-primary admin-save bottom-save" onClick={() => onSave(getStored("copy", copy))}><Save size={15} />{t(language, "saveChanges")}</button></section>;
}

function ServiceManager({ services, language, onSave }) {
  const add = () => {
    const next = [...services, {
      id: `service-${Date.now()}`, icon: "Code2", image: "photo-1460925895917-afdab827c52f",
      title: ["New service", "خدمت تازه", "نوی خدمت"],
      desc: ["Describe this service.", "این خدمت را توضیح دهید.", "دا خدمت تشریح کړئ."],
      tags: ["Custom", "Responsive", "Support"],
    }];
    setStored("services", next);
    onSave(next);
  };
  const remove = (index) => {
    const next = services.filter((_, itemIndex) => itemIndex !== index);
    setStored("services", next);
    onSave(next);
  };
  const update = (index, key, value) => {
    const next = services.map((service, itemIndex) => itemIndex === index ? { ...service, [key]: value } : service);
    setStored("services", next);
  };
  return <section className="admin-panel"><div className="admin-panel-head"><div><h3>{t(language, "navServices")}</h3><p>Edit service descriptions, card imagery and feature tags.</p></div><div className="admin-panel-actions"><button className="button button-outline admin-save" onClick={add}><Plus size={15} />Add service</button><button className="button button-primary admin-save" onClick={() => onSave(getStored("services", services))}><Save size={15} />{t(language, "saveChanges")}</button></div></div><div className="admin-edit-grid">{services.map((service, index) => <article className="admin-item-card" key={service.id}><img className="admin-item-image" src={service.image?.startsWith("http") ? service.image : imageUrl(service.image, 420)} alt="" /><span className="eyebrow"><i />{service.id}</span><LocalizedInput label="Service name" value={service.title} language={language} onChange={(title) => update(index, "title", title)} /><LocalizedInput label="Description" value={service.desc} language={language} multiline onChange={(desc) => update(index, "desc", desc)} /><label className="admin-field">Image URL<input value={service.image?.startsWith("http") ? service.image : ""} placeholder="Unsplash image path or URL" onChange={(event) => update(index, "image", event.target.value)} /></label><label className="admin-field">Features (comma separated)<input value={(service.tags || []).join(", ")} onChange={(event) => update(index, "tags", event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean))} /></label><button className="admin-delete" onClick={() => remove(index)}><Trash2 size={15} />{t(language, "delete")}</button></article>)}</div><button className="button button-primary admin-save bottom-save" onClick={() => onSave(getStored("services", services))}><Save size={15} />{t(language, "saveChanges")}</button></section>;
}

function ProjectManager({ projects, language, onSave }) {
  const update = (index, key, value) => { const next = projects.map((project, itemIndex) => itemIndex === index ? { ...project, [key]: value } : project); setStored("projects", next); };
  const add = () => { const next = [...projects, { id: `concept-${Date.now()}`, category: "business", categoryLabel: ["Corporate", "شرکتی", "شرکت"], name: ["New concept", "نمونهٔ تازه", "نوې نمونه"], desc: ["A new sample design concept.", "یک طرح نمایشی تازه.", "د ډیزاین نوې نمونه."], image: "photo-1460925895917-afdab827c52f", tone: "blue", mark: "N" }]; setStored("projects", next); onSave(next); };
  const remove = (index) => { const next = projects.filter((_, itemIndex) => itemIndex !== index); setStored("projects", next); onSave(next); };
  return <section className="admin-panel"><div className="admin-panel-head"><div><h3>{t(language, "navWork")}</h3><p>Portfolio concepts must be clearly identified as sample designs.</p></div><button className="button button-primary admin-save" onClick={add}><Plus size={16} />Add project</button></div><div className="admin-edit-grid">{projects.map((project, index) => <article className="admin-item-card" key={project.id}><img className="admin-item-image" src={project.image?.startsWith("http") ? project.image : imageUrl(project.image, 420)} alt="" /><span className="eyebrow"><i />SAMPLE DESIGN / {project.category}</span><LocalizedInput label="Project name" value={project.name} language={language} onChange={(value) => update(index, "name", value)} /><LocalizedInput label="Description" value={project.desc} language={language} multiline onChange={(value) => update(index, "desc", value)} /><label className="admin-field">Category<select value={project.category} onChange={(event) => update(index, "category", event.target.value)}>{["ecommerce", "health", "food", "hospitality", "property", "business", "education"].map((item) => <option key={item}>{item}</option>)}</select></label><label className="admin-field">Image URL<input value={project.image?.startsWith("http") ? project.image : ""} placeholder="Unsplash image path or URL" onChange={(event) => update(index, "image", event.target.value)} /></label><button className="admin-delete" onClick={() => remove(index)}><Trash2 size={15} />{t(language, "delete")}</button></article>)}</div><button className="button button-primary admin-save bottom-save" onClick={() => onSave(getStored("projects", projects))}><Save size={15} />{t(language, "saveChanges")}</button></section>;
}

function VideoManager({ videos, language, onSave }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const update = (index, key, value) => { const next = videos.map((video, itemIndex) => itemIndex === index ? { ...video, [key]: value } : video); setStored("videos", next); };
  const add = () => { const next = [...videos, { id: Date.now(), title: ["New video advertisement", "ویدیوی تبلیغاتی تازه", "نوې تبلیغاتي ویډیو"], desc: ["Add a description.", "توضیحات را اضافه کنید.", "توضیحات ورزیات کړئ."], image: "", duration: "0:30", url: "" }]; setStored("videos", next); onSave(next); };
  const remove = (index) => { const next = videos.filter((_, itemIndex) => itemIndex !== index); setStored("videos", next); onSave(next); };
  async function uploadVideo(index, file) {
    if (!file) return;
    setUploadError("");
    if (!supabase) {
      setUploadError("Configure Supabase Storage to upload video files, or provide a public MP4 / embed URL.");
      return;
    }
    if (!["video/mp4", "video/webm", "video/ogg"].includes(file.type) || file.size > 104857600) {
      setUploadError("Choose an MP4, WebM or Ogg video under 100 MB.");
      return;
    }
    setUploading(true);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
      const path = `${crypto.randomUUID()}.${extension}`;
      const { error: uploadProblem } = await supabase.storage.from("webpro-videos").upload(path, file, { contentType: file.type, upsert: false });
      if (uploadProblem) throw uploadProblem;
      const { data } = supabase.storage.from("webpro-videos").getPublicUrl(path);
      const next = videos.map((video, itemIndex) => itemIndex === index ? { ...video, url: data.publicUrl } : video);
      setStored("videos", next);
      await onSave(next);
    } catch (uploadProblem) {
      console.error("Unable to upload studio video", uploadProblem);
      setUploadError(uploadProblem.message || t(language, "genericError"));
    } finally {
      setUploading(false);
    }
  }
  return <section className="admin-panel"><div className="admin-panel-head"><div><h3>{t(language, "tabVideos")}</h3><p>Upload an MP4, WebM or Ogg file to configured Supabase Storage, or use a public MP4, YouTube or Vimeo URL.</p></div><button className="button button-primary admin-save" onClick={add}><Plus size={16} />{t(language, "addVideo")}</button></div>{!videos.length && <div className="admin-empty">{t(language, "noVideos")}</div>}{uploadError && <div className="admin-error" role="alert">{uploadError}</div>}<div className="admin-edit-grid">{videos.map((video, index) => <article className="admin-item-card" key={video.id}><span className="eyebrow"><i />VIDEO / {String(index + 1).padStart(2, "0")}</span><LocalizedInput label={t(language, "videoTitleLabel")} value={video.title} language={language} onChange={(title) => update(index, "title", title)} /><LocalizedInput label={t(language, "videoDescription")} value={video.desc} language={language} multiline onChange={(desc) => update(index, "desc", desc)} /><label className="admin-field">{t(language, "videoUrl")}<input value={video.url || ""} placeholder="https://…/video.mp4 or YouTube/Vimeo URL" onChange={(event) => update(index, "url", event.target.value)} /></label><label className="admin-field">{t(language, "imageUrl")}<input value={video.image?.startsWith("http") ? video.image : ""} placeholder="Image URL or Unsplash photo id" onChange={(event) => update(index, "image", event.target.value)} /></label><label className="admin-field admin-upload-field">Upload video file<input type="file" accept="video/mp4,video/webm,video/ogg" disabled={uploading} onChange={(event) => uploadVideo(index, event.target.files?.[0])} /><small>MP4, WebM or Ogg · maximum 100 MB. Requires Supabase Storage.</small></label><button className="admin-delete" onClick={() => remove(index)}><Trash2 size={15} />{t(language, "delete")}</button></article>)}</div><button className="button button-primary admin-save bottom-save" disabled={uploading} onClick={() => onSave(getStored("videos", videos))}><Save size={15} />{uploading ? "Uploading…" : t(language, "saveChanges")}</button></section>;
}
