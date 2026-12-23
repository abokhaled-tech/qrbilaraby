"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LinkField = { platform: string; title: string; url: string };
const initialLinks: LinkField[] = [
  { platform: "Facebook", title: "فيسبوك", url: "" },
  { platform: "Instagram", title: "إنستغرام", url: "" },
  { platform: "TikTok", title: "تيك توك", url: "" },
  { platform: "YouTube", title: "يوتيوب", url: "" },
  { platform: "X", title: "X", url: "" },
];

function slugify(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "my-business";
}

function fileExtension(file: File) {
  return file.name.split(".").pop()?.toLowerCase() || "png";
}

async function dominantColor(file: File) {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error("تعذر قراءة الشعار")); });
  const canvas = document.createElement("canvas");
  canvas.width = 30; canvas.height = 30;
  const context = canvas.getContext("2d");
  if (!context) return "#0f766e";
  context.drawImage(image, 0, 0, 30, 30);
  const pixels = context.getImageData(0, 0, 30, 30).data;
  let r = 0; let g = 0; let b = 0; let count = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 80) continue;
    r += pixels[i]; g += pixels[i + 1]; b += pixels[i + 2]; count += 1;
  }
  URL.revokeObjectURL(url);
  if (!count) return "#0f766e";
  return `#${[r, g, b].map((value) => Math.round(value / count).toString(16).padStart(2, "0")).join("")}`;
}

export default function CreateBusinessForm() {
  const [form, setForm] = useState({ name: "", slug: "", description: "", phone: "", whatsapp: "", address: "", maps_url: "", theme_color: "#0f766e" });
  const [links, setLinks] = useState(initialLinks);
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [autoColor, setAutoColor] = useState(true);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key: keyof typeof form, value: string) { setForm((current) => ({ ...current, [key]: value })); }

  async function handleLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage("");
    if (!file.type.match(/^image\/(png|jpeg|webp)$/)) return setMessage("الشعار يجب أن يكون PNG أو JPG أو WebP");
    if (file.size > 2 * 1024 * 1024) return setMessage("حجم الشعار يجب ألا يتجاوز 2MB");
    const preview = URL.createObjectURL(file);
    const image = new Image(); image.src = preview;
    await new Promise<void>((resolve) => { image.onload = () => resolve(); image.onerror = () => resolve(); });
    if (image.width !== image.height || image.width < 400 || image.height < 400) {
      URL.revokeObjectURL(preview);
      return setMessage("استخدم شعارًا مربعًا بمقاس 800×800 بكسل، وبحد أدنى 400×400");
    }
    setLogo(file); setLogoPreview(preview);
    if (autoColor) update("theme_color", await dominantColor(file));
  }

  function updateLink(index: number, value: string) { setLinks((current) => current.map((link, itemIndex) => itemIndex === index ? { ...link, url: value } : link)); }

  async function uploadLogo(userId: string, slug: string) {
    if (!logo) return "";
    const supabase = createClient();
    const path = `${userId}/${slug}/logo.${fileExtension(logo)}`;
    const { error } = await supabase.storage.from("business-assets").upload(path, logo, { upsert: true, contentType: logo.type });
    if (error) throw new Error(`تعذر رفع الشعار: ${error.message}`);
    return supabase.storage.from("business-assets").getPublicUrl(path).data.publicUrl;
  }

  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("انتهت الجلسة. سجّل الدخول ثم حاول مرة أخرى.");
      const slug = slugify(form.slug || form.name);
      const logo_url = await uploadLogo(user.id, slug);
      const cleanLinks = links.filter((link) => link.url.trim()).map((link) => ({ ...link, url: link.url.startsWith("http") ? link.url.trim() : `https://${link.url.trim()}` }));
      const response = await fetch("/api/businesses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, slug, logo_url, links: cleanLinks }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر حفظ الصفحة");
      window.location.href = data.url;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "حدث خطأ غير متوقع");
    } finally { setLoading(false); }
  }

  return <main className="simple-page"><form className="simple-card business-form business-form-wide" onSubmit={submit}>
    <span className="simple-kicker">الخطوة الثانية بعد التسجيل</span><h1>أنشئ صفحة نشاطك</h1><p className="form-intro">أدخل معلومات نشاطك مرة واحدة، وسننشئ لك صفحة دائمة ورابط QR خاصًا بك.</p>
    <div className="form-section-title">بيانات النشاط</div>
    <div className="form-two-col"><label>اسم الشركة أو النشاط<input required value={form.name} onChange={(event) => { update("name", event.target.value); if (!form.slug) update("slug", slugify(event.target.value)); }} placeholder="مثال: مركز الصفا" /></label><label>الرابط المختصر<input required dir="ltr" placeholder="al-safa" value={form.slug} onChange={(event) => update("slug", slugify(event.target.value))} /><small>حروف إنجليزية وأرقام وشرطة فقط.</small></label></div>
    <label>نبذة بسيطة<textarea maxLength={500} value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="اكتب سطرًا يعرّف العملاء بنشاطك وخدماتك" /></label>
    <div className="form-two-col"><label>رقم الاتصال<input dir="ltr" value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="+962..." /></label><label>واتساب بدون + أو مسافات<input dir="ltr" value={form.whatsapp} onChange={(event) => update("whatsapp", event.target.value)} placeholder="962..." /></label></div>
    <label>العنوان أو المدينة<input value={form.address} onChange={(event) => update("address", event.target.value)} placeholder="عمّان، الأردن" /></label><label>رابط الموقع على الخريطة<input dir="ltr" type="url" value={form.maps_url} onChange={(event) => update("maps_url", event.target.value)} placeholder="https://maps.google.com/..." /></label>
    <div className="form-section-title">الشعار والهوية</div>
    <div className="logo-upload-row"><label className="logo-dropzone">{logoPreview ? <img src={logoPreview} alt="معاينة الشعار" /> : <span className="upload-plus">+</span>}<span>{logo ? "تغيير الشعار" : "رفع الشعار"}</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogo} /></label><div className="logo-hint"><strong>المقاس المقترح: 800×800 بكسل</strong><span>يجب أن يكون الشعار مربعًا.</span><span>PNG أو JPG أو WebP، وبحد أقصى 2MB.</span></div></div>
    <div className="color-row"><label className="color-picker-label">اللون الرئيسي<input type="color" value={form.theme_color} onChange={(event) => { setAutoColor(false); update("theme_color", event.target.value); }} /></label><div><strong>{autoColor ? "تنسيق تلقائي حسب الشعار" : "لون مخصص"}</strong><span className="color-help">يمكنك اختيار لون يدويًا أو ترك النظام يستخرج لونًا مناسبًا من الشعار.</span></div><label className="toggle-label"><input type="checkbox" checked={autoColor} onChange={(event) => setAutoColor(event.target.checked)} /> تلقائي</label></div>
    <div className="form-section-title">صفحات التواصل الاجتماعي</div>
    <div className="social-fields">{links.map((link, index) => <label key={link.platform}><span>{link.title}</span><input dir="ltr" type="url" placeholder={`https://${link.platform.toLowerCase()}.com/...`} value={link.url} onChange={(event) => updateLink(index, event.target.value)} /></label>)}</div>
    {message && <p className="auth-message">{message}</p>}<button className="button button-primary" disabled={loading}>{loading ? "جارٍ رفع الشعار وحفظ الصفحة..." : "حفظ ونشر الصفحة"}</button><Link className="auth-home" href="/">العودة للرئيسية</Link>
  </form></main>;
}
