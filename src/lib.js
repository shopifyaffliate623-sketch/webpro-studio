import { createClient } from "@supabase/supabase-js";

const storageKeys = {
  inquiries: "webpro.inquiries",
  prices: "webpro.prices",
  videos: "webpro.videos",
  testimonials: "webpro.testimonials",
  contact: "webpro.contact",
  handled: "webpro.handled",
  visits: "webpro.visits",
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export function getStored(key, fallback) {
  try {
    const raw = localStorage.getItem(storageKeys[key] ?? key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error(`Unable to read local ${key} data`, error);
    return fallback;
  }
}

export function setStored(key, value) {
  localStorage.setItem(storageKeys[key] ?? key, JSON.stringify(value));
}

export async function saveInquiry(inquiry) {
  if (supabase) {
    const { error } = await supabase.from("inquiries").insert(inquiry);
    if (error) throw error;
    return;
  }
  const existing = getStored("inquiries", []);
  setStored("inquiries", [{ ...inquiry, id: crypto.randomUUID(), created_at: new Date().toISOString() }, ...existing]);
}

export async function loadInquiries() {
  if (supabase) {
    const { data, error } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  }
  return getStored("inquiries", []);
}

export function getWhatsAppLink(phone, text = "") {
  const number = (phone || import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function getEmbedUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}`;
    if ((parsed.hostname === "youtube.com" || parsed.hostname.endsWith(".youtube.com")) && parsed.searchParams.has("v")) return `https://www.youtube-nocookie.com/embed/${parsed.searchParams.get("v")}`;
    if ((parsed.hostname === "youtube.com" || parsed.hostname.endsWith(".youtube.com")) && parsed.pathname.startsWith("/embed/")) return url;
    if (parsed.hostname === "vimeo.com" || parsed.hostname.endsWith(".vimeo.com")) return `https://player.vimeo.com/video/${parsed.pathname.split("/").filter(Boolean).pop()}`;
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname + parsed.search)) return parsed.href;
    return "";
  } catch {
    return "";
  }
}

export function updatePageMeta(title, description) {
  document.title = title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", description);
}
