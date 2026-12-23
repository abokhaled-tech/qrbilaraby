"use client";

import { useEffect, useMemo, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

function makeSlug(value: string) {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return cleaned || "my-business";
}

export default function QuickQrGenerator() {
  const [name, setName] = useState("مركز الصفا");
  const [slug, setSlug] = useState("al-safa");
  const [phone, setPhone] = useState("+201022187294");
  const [whatsapp, setWhatsapp] = useState("201022187294");
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("https://qr.abokhaled.tech");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const previewUrl = useMemo(() => {
    const params = new URLSearchParams({
      name: name.trim() || "نشاطي التجاري",
      slug: makeSlug(slug || name),
      phone: phone.trim(),
      whatsapp: whatsapp.replace(/\D/g, ""),
    });

    return `${origin}/preview?${params.toString()}`;
  }, [name, origin, phone, slug, whatsapp]);

  function downloadQr() {
    const canvas = document.getElementById("quick-qr-canvas") as HTMLCanvasElement | null;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `${makeSlug(slug || name)}-qr.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  async function copyUrl() {
    await navigator.clipboard.writeText(previewUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="generator-section shell" id="create-qr">
      <div className="generator-heading">
        <div>
          <div className="section-kicker">جرّبه الآن بنفسك</div>
          <h2>أنشئ أول QR لنشاطك <span>خلال دقيقة.</span></h2>
        </div>
        <p>أدخل بيانات تجريبية وشاهد كيف ستظهر صفحتك لعملائك. لا تحتاج إلى حساب في هذه المعاينة.</p>
      </div>

      <div className="generator-card">
        <div className="generator-form">
          <div className="form-field">
            <label htmlFor="business-name">اسم النشاط</label>
            <input id="business-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="مثال: مركز الصفا" />
          </div>
          <div className="form-field">
            <label htmlFor="business-slug">الرابط المختصر</label>
            <input id="business-slug" value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="al-safa" dir="ltr" />
            <small>استخدم حروفًا إنجليزية وأرقامًا وشرطة فقط.</small>
          </div>
          <div className="form-row">
            <div className="form-field"><label htmlFor="business-phone">رقم الاتصال</label><input id="business-phone" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+962..." dir="ltr" /></div>
            <div className="form-field"><label htmlFor="business-whatsapp">رقم واتساب</label><input id="business-whatsapp" value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} placeholder="962..." dir="ltr" /></div>
          </div>
          <p className="generator-note"><span>✓</span> هذه معاينة فورية. حفظ البيانات داخل حسابك سيُضاف مع التسجيل.</p>
        </div>

        <div className="generator-result">
          <div className="qr-frame"><QRCodeCanvas id="quick-qr-canvas" value={previewUrl} size={194} level="H" includeMargin bgColor="#ffffff" fgColor="#102235" /></div>
          <strong>{name.trim() || "نشاطي التجاري"}</strong>
          <span className="result-url">يفتح صفحة المعاينة الخاصة بك</span>
          <div className="result-actions"><button type="button" className="button button-primary" onClick={downloadQr}>تنزيل الكود</button><button type="button" className="copy-button" onClick={copyUrl}>{copied ? "تم النسخ ✓" : "نسخ الرابط"}</button></div>
        </div>
      </div>
    </section>
  );
}
