"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type EditableLink = { id: string; title: string; platform: string | null; url: string; sort_order: number; is_active: boolean };
export type EditableProduct = { id: string; name: string; description: string | null; price: number | null; image_url: string | null; sort_order: number; is_active: boolean };
export type EditableBusiness = { id: string; name: string; slug: string; description: string | null; logo_url: string | null; phone: string | null; whatsapp: string | null; address: string | null; maps_url: string | null; theme_color: string; is_active: boolean; business_links: EditableLink[]; business_products: EditableProduct[] };

type FormState = { name: string; slug: string; description: string; phone: string; whatsapp: string; address: string; maps_url: string; theme_color: string; is_active: boolean };
type ProductState = { name: string; description: string; price: string; image_url: string; imageFile?: File; imagePreview?: string };

function normalizeUrl(value: string) { const trimmed = value.trim(); return trimmed && !/^https?:\/\//i.test(trimmed) ? `https://${trimmed}` : trimmed; }
function extension(file: File) { return file.name.split(".").pop()?.toLowerCase() || "jpg"; }

export default function BusinessEditor({ business }: { business: EditableBusiness }) {
  const [form, setForm] = useState<FormState>({ name: business.name, slug: business.slug, description: business.description || "", phone: business.phone || "", whatsapp: business.whatsapp || "", address: business.address || "", maps_url: business.maps_url || "", theme_color: business.theme_color, is_active: business.is_active });
  const [links, setLinks] = useState(business.business_links.sort((a, b) => a.sort_order - b.sort_order).map((link) => ({ title: link.title, platform: link.platform || "", url: link.url })));
  const [products, setProducts] = useState<ProductState[]>(business.business_products.sort((a, b) => a.sort_order - b.sort_order).map((product) => ({ name: product.name, description: product.description || "", price: product.price === null ? "" : String(product.price), image_url: product.image_url || "" })));
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function update(key: keyof FormState, value: string | boolean) { setForm((current) => ({ ...current, [key]: value })); }
  function updateLink(index: number, value: string) { setLinks((current) => current.map((link, itemIndex) => itemIndex === index ? { ...link, url: value } : link)); }
  function updateProduct(index: number, key: keyof ProductState, value: string) { setProducts((current) => current.map((product, itemIndex) => itemIndex === index ? { ...product, [key]: value } : product)); }
  function addProduct() { setProducts((current) => [...current, { name: "", description: "", price: "", image_url: "" }]); }
  function removeProduct(index: number) { setProducts((current) => { if (current[index]?.imagePreview) URL.revokeObjectURL(current[index].imagePreview as string); return current.filter((_, itemIndex) => itemIndex !== index); }); }

  async function selectProductImage(index: number, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { setMessage("صورة المنتج يجب أن تكون PNG أو JPG أو WebP"); return; }
    if (file.size > 2 * 1024 * 1024) { setMessage("حجم صورة المنتج يجب ألا يتجاوز 2MB"); return; }
    const preview = URL.createObjectURL(file);
    setProducts((current) => current.map((product, itemIndex) => itemIndex === index ? { ...product, imageFile: file, imagePreview: preview } : product));
    setMessage("");
  }

  async function uploadProductImage(product: ProductState, userId: string, index: number) {
    if (!product.imageFile) return product.image_url ? normalizeUrl(product.image_url) : "";
    const path = `${userId}/${business.id}/products/${crypto.randomUUID()}-${index}.${extension(product.imageFile)}`;
    const supabase = createClient();
    const { error } = await supabase.storage.from("business-assets").upload(path, product.imageFile, { upsert: false, contentType: product.imageFile.type, cacheControl: "31536000" });
    if (error) throw new Error(`تعذر رفع صورة المنتج: ${error.message}`);
    return supabase.storage.from("business-assets").getPublicUrl(path).data.publicUrl;
  }

  async function save(event: FormEvent) {
    event.preventDefault(); setSaving(true); setMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("انتهت الجلسة. سجّل الدخول مرة أخرى.");
      const savedProducts = [];
      for (let index = 0; index < products.length; index += 1) {
        const product = products[index];
        if (!product.name.trim()) continue;
        savedProducts.push({ name: product.name.trim(), description: product.description.trim(), price: product.price.trim() ? Number(product.price) : null, image_url: await uploadProductImage(product, user.id, index) });
      }
      const response = await fetch("/api/businesses", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: business.id, ...form, maps_url: normalizeUrl(form.maps_url), links: links.filter((link) => link.url.trim()).map((link) => ({ ...link, url: normalizeUrl(link.url) })), products: savedProducts }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر حفظ التعديلات");
      setMessage("تم حفظ التعديلات والصور بنجاح");
    } catch (error) { setMessage(error instanceof Error ? error.message : "حدث خطأ غير متوقع"); }
    finally { setSaving(false); }
  }

  return <article className="editor-card"><div className="editor-card-head"><div><span className={form.is_active ? "status-pill status-active" : "status-pill"}>{form.is_active ? "نشطة" : "متوقفة"}</span><h2>{business.name}</h2><a href={`/p/${form.slug}`} target="_blank" rel="noreferrer">qr.abokhaled.tech/p/{form.slug} ↗</a></div><Link href={`/p/${form.slug}`} target="_blank" className="editor-preview">معاينة</Link></div><form onSubmit={save} className="editor-form"><div className="editor-fields"><label>اسم النشاط<input required value={form.name} onChange={(event) => update("name", event.target.value)} /></label><label>الرابط المختصر<input dir="ltr" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(event) => update("slug", event.target.value.toLowerCase())} /></label></div><label>النبذة<textarea maxLength={500} value={form.description} onChange={(event) => update("description", event.target.value)} /></label><div className="editor-fields"><label>رقم الاتصال<input dir="ltr" value={form.phone} onChange={(event) => update("phone", event.target.value)} /></label><label>واتساب<input dir="ltr" value={form.whatsapp} onChange={(event) => update("whatsapp", event.target.value.replace(/\D/g, ""))} /></label></div><label>العنوان<input value={form.address} onChange={(event) => update("address", event.target.value)} /></label><label>رابط الخريطة<input dir="ltr" type="url" value={form.maps_url} onChange={(event) => update("maps_url", event.target.value)} /></label><div className="editor-links"><strong>روابط التواصل</strong>{links.map((link, index) => <div className="editor-link-row" key={`${link.platform}-${index}`}><span>{link.title}</span><input dir="ltr" type="url" placeholder={`https://${link.platform}.com/...`} value={link.url} onChange={(event) => updateLink(index, event.target.value)} /></div>)}</div><div className="catalog-editor"><div className="catalog-editor-head"><div><strong>كتالوج المنتجات</strong><span>أضف منتجاتك ليطلبها العميل عبر واتساب.</span></div><button type="button" className="editor-add" onClick={addProduct}>+ إضافة منتج</button></div>{products.length === 0 && <p className="catalog-empty">لم تضف منتجات بعد. يمكنك استخدام الصفحة كبطاقة تعريف فقط.</p>}{products.map((product, index) => <div className="product-editor-row" key={index}><div className="product-editor-main"><div className="product-image-picker">{product.imagePreview || product.image_url ? <img src={product.imagePreview || product.image_url} alt="معاينة المنتج" /> : <span>صورة</span>}<label className="editor-image-button">{product.imageFile || product.image_url ? "تغيير الصورة" : "رفع صورة"}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => selectProductImage(index, event)} /></label><small>PNG/JPG/WebP حتى 2MB</small></div><input required placeholder="اسم المنتج" value={product.name} onChange={(event) => updateProduct(index, "name", event.target.value)} /><input placeholder="وصف مختصر" value={product.description} onChange={(event) => updateProduct(index, "description", event.target.value)} /><div className="product-editor-inline"><input type="number" min="0" step="0.01" placeholder="السعر" value={product.price} onChange={(event) => updateProduct(index, "price", event.target.value)} /><input dir="ltr" type="url" placeholder="أو رابط صورة خارجي" value={product.image_url} onChange={(event) => updateProduct(index, "image_url", event.target.value)} /></div></div><button type="button" className="editor-remove" onClick={() => removeProduct(index)} aria-label="حذف المنتج">×</button></div>)}</div><div className="editor-options"><label className="color-picker-label">اللون الرئيسي<input type="color" value={form.theme_color} onChange={(event) => update("theme_color", event.target.value)} /></label><label className="toggle-label"><input type="checkbox" checked={form.is_active} onChange={(event) => update("is_active", event.target.checked)} /> الصفحة منشورة</label></div>{message && <p className="editor-message">{message}</p>}<button className="button button-primary" disabled={saving}>{saving ? "جارٍ رفع الصور وحفظ التعديلات..." : "حفظ التعديلات"}</button></form></article>;
}
