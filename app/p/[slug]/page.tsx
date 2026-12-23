import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PermanentQr from "@/components/PermanentQr";

type PageProps = { params: Promise<{ slug: string }> };
type BusinessPageData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  maps_url: string | null;
  theme_color: string;
  business_links: Array<{ id: string; title: string; url: string; sort_order: number; is_active: boolean }>;
  business_products: Array<{ id: string; name: string; description: string | null; price: number | null; image_url: string | null; sort_order: number; is_active: boolean }>;
};

async function getBusiness(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("businesses").select("id, name, slug, description, logo_url, phone, whatsapp, address, maps_url, theme_color, business_links(id, title, url, sort_order, is_active), business_products(id, name, description, price, image_url, sort_order, is_active)").eq("slug", slug).eq("is_active", true).maybeSingle();
  return data as BusinessPageData | null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const business = await getBusiness(slug);
  return { title: business?.name || "النشاط غير موجود", description: business?.description || "صفحة نشاط تجاري عبر كيو آر بالعربي", openGraph: business ? { title: business.name, description: business.description || "صفحة نشاط تجاري عبر كيو آر بالعربي", images: business.logo_url ? [business.logo_url] : undefined } : undefined };
}

export default async function BusinessPage({ params }: PageProps) {
  const { slug } = await params;
  const business = await getBusiness(slug);
  if (!business) notFound();

  const links = [...(business.business_links || [])].filter((link) => link.is_active).sort((a, b) => a.sort_order - b.sort_order);
  const products = [...(business.business_products || [])].filter((product) => product.is_active).sort((a, b) => a.sort_order - b.sort_order);
  const phoneUrl = business.phone ? `tel:${business.phone}` : undefined;
  const whatsappUrl = business.whatsapp ? `https://wa.me/${business.whatsapp}` : undefined;

  return (
    <main dir="rtl" className="preview-page" style={{ "--business-color": business.theme_color } as React.CSSProperties}>
      <section className="preview-profile">
        <div className="preview-cover"><span /><span /></div>
        <div className="preview-body">
          <div className="preview-avatar">{business.logo_url ? <img src={business.logo_url} alt={`شعار ${business.name}`} /> : business.name.charAt(0)}</div>
          <span className="preview-badge">✓ صفحة النشاط</span>
          <h1>{business.name}</h1>
          <p>{business.description || "صفحة التواصل الموحدة الخاصة بهذا النشاط التجاري."}</p>
          {(phoneUrl || whatsappUrl) && <div className="preview-actions">{phoneUrl && <a href={phoneUrl}>اتصال</a>}{whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noreferrer">واتساب</a>}</div>}
          <div className="preview-link-list">
            {links.map((link) => <a key={link.id} href={link.url} target="_blank" rel="noreferrer">{link.title}<b>↗</b></a>)}
            {business.maps_url && <a href={business.maps_url} target="_blank" rel="noreferrer">موقع النشاط على الخريطة<b>↗</b></a>}
            {business.address && <div className="preview-address">📍 {business.address}</div>}
          </div>
          {products.length > 0 && <section className="catalog-public"><div className="catalog-public-heading"><span>كتالوج النشاط</span><small>{products.length} منتجات</small></div><div className="catalog-public-grid">{products.map((product) => { const orderText = `مرحبًا، أريد طلب: ${product.name}${product.price !== null ? ` — السعر ${product.price}` : ""}`; const orderUrl = business.whatsapp ? `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(orderText)}` : undefined; return <article className="public-product" key={product.id}>{product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" /> : <div className="public-product-placeholder">{product.name.charAt(0)}</div>}<div className="public-product-info"><h2>{product.name}</h2>{product.description && <p>{product.description}</p>}<div className="public-product-bottom">{product.price !== null && <strong>{product.price}</strong>}{orderUrl && <a href={orderUrl} target="_blank" rel="noreferrer">اطلب عبر واتساب</a>}</div></div></article>; })}</div></section>}
          <PermanentQr url={`${process.env.NEXT_PUBLIC_APP_URL || "https://qr.abokhaled.tech"}/p/${business.slug}`} name={business.name} />
          <div className="preview-footer-note">أنشئت بواسطة <Link href="/">كيو آر بالعربي</Link></div>
        </div>
      </section>
    </main>
  );
}
