import Link from "next/link";

type PreviewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined, fallback = "") {
  return Array.isArray(value) ? value[0] || fallback : value || fallback;
}

export default async function PreviewPage({ searchParams }: PreviewProps) {
  const query = await searchParams;
  const name = first(query.name, "نشاطي التجاري");
  const phone = first(query.phone, "+962000000000");
  const whatsapp = first(query.whatsapp, phone.replace(/\D/g, ""));

  return (
    <main dir="rtl" className="preview-page">
      <section className="preview-profile">
        <Link href="/" className="preview-back">← العودة إلى كيو آر بالعربي</Link>
        <div className="preview-cover"><span /><span /></div>
        <div className="preview-body">
          <div className="preview-avatar">{name.trim().charAt(0) || "ن"}</div>
          <span className="preview-badge">✓ صفحة تجريبية</span>
          <h1>{name}</h1>
          <p>صفحة التواصل الموحدة الخاصة بهذا النشاط التجاري.</p>
          <div className="preview-actions"><a href={`tel:${phone}`}>اتصال</a><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">واتساب</a></div>
          <div className="preview-link-list"><a href={`tel:${phone}`}>رقم التواصل <b>↗</b></a><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">تواصل عبر واتساب <b>↗</b></a><a href="https://maps.google.com" target="_blank" rel="noreferrer">موقع النشاط على الخريطة <b>↗</b></a></div>
          <div className="preview-footer-note">أنشئت بواسطة <Link href="/">كيو آر بالعربي</Link></div>
        </div>
      </section>
    </main>
  );
}
