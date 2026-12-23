"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export type EditableLink = { id: string; title: string; platform: string | null; url: string; sort_order: number; is_active: boolean };
export type EditableBusiness = { id: string; name: string; slug: string; description: string | null; logo_url: string | null; phone: string | null; whatsapp: string | null; address: string | null; maps_url: string | null; theme_color: string; is_active: boolean; business_links: EditableLink[] };

type FormState = { name: string; slug: string; description: string; phone: string; whatsapp: string; address: string; maps_url: string; theme_color: string; is_active: boolean };

function normalizeUrl(value: string) { const trimmed = value.trim(); return trimmed && !/^https?:\/\//i.test(trimmed) ? `https://${trimmed}` : trimmed; }

export default function BusinessEditor({ business }: { business: EditableBusiness }) {
  const [form, setForm] = useState<FormState>({ name: business.name, slug: business.slug, description: business.description || "", phone: business.phone || "", whatsapp: business.whatsapp || "", address: business.address || "", maps_url: business.maps_url || "", theme_color: business.theme_color, is_active: business.is_active });
  const [links, setLinks] = useState(business.business_links.sort((a, b) => a.sort_order - b.sort_order).map((link) => ({ title: link.title, platform: link.platform || "", url: link.url })));
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function update(key: keyof FormState, value: string | boolean) { setForm((current) => ({ ...current, [key]: value })); }
  function updateLink(index: number, value: string) { setLinks((current) => current.map((link, itemIndex) => itemIndex === index ? { ...link, url: value } : link)); }

  async function save(event: FormEvent) {
    event.preventDefault(); setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/businesses", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: business.id, ...form, maps_url: normalizeUrl(form.maps_url), links: links.filter((link) => link.url.trim()).map((link) => ({ ...link, url: normalizeUrl(link.url) })) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر حفظ التعديلات");
      setMessage("تم حفظ التعديلات بنجاح");
    } catch (error) { setMessage(error instanceof Error ? error.message : "حدث خطأ غير متوقع"); }
    finally { setSaving(false); }
  }

  return <article className="editor-card"><div className="editor-card-head"><div><span className={form.is_active ? "status-pill status-active" : "status-pill"}>{form.is_active ? "نشطة" : "متوقفة"}</span><h2>{business.name}</h2><a href={`/p/${form.slug}`} target="_blank" rel="noreferrer">qr.abokhaled.tech/p/{form.slug} ↗</a></div><Link href={`/p/${form.slug}`} target="_blank" className="editor-preview">معاينة</Link></div><form onSubmit={save} className="editor-form"><div className="editor-fields"><label>اسم النشاط<input required value={form.name} onChange={(event) => update("name", event.target.value)} /></label><label>الرابط المختصر<input dir="ltr" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(event) => update("slug", event.target.value.toLowerCase())} /></label></div><label>النبذة<textarea maxLength={500} value={form.description} onChange={(event) => update("description", event.target.value)} /></label><div className="editor-fields"><label>رقم الاتصال<input dir="ltr" value={form.phone} onChange={(event) => update("phone", event.target.value)} /></label><label>واتساب<input dir="ltr" value={form.whatsapp} onChange={(event) => update("whatsapp", event.target.value.replace(/\D/g, ""))} /></label></div><label>العنوان<input value={form.address} onChange={(event) => update("address", event.target.value)} /></label><label>رابط الخريطة<input dir="ltr" type="url" value={form.maps_url} onChange={(event) => update("maps_url", event.target.value)} /></label><div className="editor-links"><strong>روابط التواصل</strong>{links.map((link, index) => <div className="editor-link-row" key={`${link.platform}-${index}`}><span>{link.title}</span><input dir="ltr" type="url" placeholder={`https://${link.platform}.com/...`} value={link.url} onChange={(event) => updateLink(index, event.target.value)} /></div>)}</div><div className="editor-options"><label className="color-picker-label">اللون الرئيسي<input type="color" value={form.theme_color} onChange={(event) => update("theme_color", event.target.value)} /></label><label className="toggle-label"><input type="checkbox" checked={form.is_active} onChange={(event) => update("is_active", event.target.checked)} /> الصفحة منشورة</label></div>{message && <p className="editor-message">{message}</p>}<button className="button button-primary" disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ التعديلات"}</button></form></article>;
}
