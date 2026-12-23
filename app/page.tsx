import Link from "next/link";
import QuickQrGenerator from "@/components/QuickQrGenerator";

const features = [
  {
    number: "01",
    title: "كل روابطك في مكان واحد",
    text: "اجمع واتساب، الاتصال، حسابات التواصل وموقعك داخل صفحة واحدة مرتبة.",
    icon: "↗",
  },
  {
    number: "02",
    title: "QR ديناميكي يتغير معك",
    text: "حدّث بياناتك أو روابطك في أي وقت دون إعادة طباعة الكود.",
    icon: "⌁",
  },
  {
    number: "03",
    title: "جاهز للمشاركة والطباعة",
    text: "نزّل كودك بجودة مناسبة وشاركه على الكاونتر أو الفاتورة أو بطاقة العمل.",
    icon: "▣",
  },
];

const steps = [
  ["أنشئ صفحتك", "أدخل اسم نشاطك وبيانات التواصل الأساسية."],
  ["أضف روابطك", "اختر حساباتك، موقعك، واتساب وأي رابط مهم."],
  ["شارك كودك", "نزّل QR وابدأ استقبال عملائك من رابط واحد."],
];

const faqs = [
  ["ما الذي يحصل عليه نشاطي؟", "صفحة تعريفية قابلة للمشاركة تجمع بيانات التواصل والروابط المهمة، مع QR Code خاص بنشاطك."],
  ["هل التجربة المجانية تحتاج بطاقة بنكية؟", "لا. ابدأ أول 30 يومًا مجانًا دون إدخال بطاقة بنكية."],
  ["هل أستطيع تعديل الصفحة بعد طباعة QR؟", "نعم. الكود يقود إلى رابط ديناميكي، لذلك يمكنك تعديل محتوى الصفحة دون تغيير الكود."],
  ["هل الخدمة مناسبة لبلدي؟", "نعم. صُممت كيو آر بالعربي للأنشطة في سوريا والأردن وفلسطين وجميع الدول العربية."],
];

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

function SocialIcon({ label }: { label: string }) {
  return <span className="social-icon">{label}</span>;
}

export default function HomePage() {
  return (
    <main>
      <nav className="nav shell" aria-label="التنقل الرئيسي">
        <Link className="brand" href="/" aria-label="كيو آر بالعربي - الصفحة الرئيسية">
          <BrandMark />
          <span>
            <strong>كيو آر بالعربي</strong>
            <small>كل نشاطك في كود واحد</small>
          </span>
        </Link>

        <div className="nav-links">
          <a href="#features">المزايا</a>
          <a href="#how-it-works">كيف يعمل؟</a>
          <a href="#faq">الأسئلة الشائعة</a>
        </div>

        <div className="nav-actions">
          <Link className="login-link" href="/login">تسجيل الدخول</Link>
          <Link className="button button-small button-outline" href="/register">أنشئ كودك مجانًا</Link>
        </div>
      </nav>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> تجربة مجانية لمدة 30 يومًا</div>
          <h1>خلِّ وصول عملائك إليك <em>أسهل.</em></h1>
          <p className="hero-lead">
            صفحة واحدة تجمع كل وسائل التواصل الخاصة بنشاطك التجاري، وQR Code واحد يفتحها لعملائك في لحظة.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="#create-qr">
              أنشئ كودك مجانًا <span>←</span>
            </Link>
            <a className="text-link" href="#how-it-works">اكتشف كيف يعمل <span>↓</span></a>
          </div>
          <div className="hero-note"><span className="check">✓</span> بدون بطاقة بنكية <span className="dot-separator">·</span> إعداد خلال دقائق</div>
        </div>

        <div className="hero-visual" aria-label="معاينة صفحة نشاط تجاري">
          <div className="glow glow-one" />
          <div className="glow glow-two" />
          <div className="phone-card">
            <div className="phone-topbar"><span>9:41</span><span>● ● ●</span></div>
            <div className="profile-cover"><span className="cover-shape cover-shape-one" /><span className="cover-shape cover-shape-two" /></div>
            <div className="profile-content">
              <div className="profile-avatar">م</div>
              <span className="verified">✓ موثّق</span>
              <h2>مركز الصفا</h2>
              <p>خدمات احترافية وحلول متكاملة لعملائنا</p>
              <div className="quick-actions"><span>اتصال</span><span>واتساب</span><span>الموقع</span></div>
              <div className="profile-links"><div><SocialIcon label="f" /> فيسبوك <b>↗</b></div><div><SocialIcon label="◎" /> إنستغرام <b>↗</b></div><div><SocialIcon label="▶" /> موقعنا الإلكتروني <b>↗</b></div></div>
              <div className="phone-qr"><div className="mini-qr"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><span>امسح للوصول<br /><b>في أي وقت</b></span></div>
            </div>
          </div>
          <div className="floating-tag tag-top"><span>✦</span> رابطك جاهز</div>
          <div className="floating-tag tag-bottom"><span>↗</span> أكثر سهولة لعملائك</div>
        </div>
      </section>

      <section className="trust-strip shell" aria-label="معلومات الخدمة">
        <span>مصمم للأنشطة العربية</span><span className="trust-line" /><strong>سوريا</strong><strong>الأردن</strong><strong>فلسطين</strong><strong>وجميع الدول العربية</strong>
      </section>

      <QuickQrGenerator />

      <section className="section shell" id="features">
        <div className="section-heading"><div><div className="section-kicker">لماذا كيو آر بالعربي؟</div><h2>كل ما يحتاجه عميلك، <span>في مكان واحد.</span></h2></div><p>لا تجعل عميلك يبحث عنك بين روابط متفرقة. امنحه طريقًا واضحًا يصل إلى نشاطك من أول مسح.</p></div>
        <div className="feature-grid">{features.map((feature) => <article className="feature-card" key={feature.number}><div className="feature-top"><span className="feature-icon">{feature.icon}</span><span>{feature.number}</span></div><h3>{feature.title}</h3><p>{feature.text}</p><a href="#how-it-works">اعرف المزيد <span>←</span></a></article>)}</div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="shell how-inner"><div className="how-copy"><div className="section-kicker">ابدأ في ثلاث خطوات</div><h2>من الفكرة إلى <span>كود جاهز</span> للمشاركة.</h2><p>لا تحتاج إلى خبرة تقنية. أدخل بياناتك، اختر شكل صفحتك، وخذ كودك معك.</p><Link className="button button-primary" href="/register">ابدأ مجانًا الآن <span>←</span></Link></div><div className="steps">{steps.map(([title, text], index) => <div className="step" key={title}><div className="step-number">0{index + 1}</div><div><h3>{title}</h3><p>{text}</p></div></div>)}</div></div>
      </section>

      <section className="offer-section shell"><div className="offer-card"><div className="offer-copy"><div className="offer-label"><span>عرض الإطلاق</span><strong>30 يومًا مجانًا</strong></div><h2>خلِّ أول خطوة في تطوير نشاطك <span>أسهل.</span></h2><p>أنشئ صفحتك اليوم، جرّب كل المزايا الأساسية، وابدأ استقبال عملائك من رابط واحد.</p><Link className="button button-light" href="/register">أنشئ كودك مجانًا <span>←</span></Link></div><div className="offer-stamp"><div className="stamp-inner"><strong>QR</strong><span>بالعربي</span><small>ابدأ الآن</small></div></div></div></section>

      <section className="faq-section shell" id="faq"><div className="section-heading faq-heading"><div><div className="section-kicker">أسئلة سريعة</div><h2>كل ما تريد معرفته، <span>بوضوح.</span></h2></div><p>إذا لم تجد إجابتك هنا، تواصل معنا وسنساعدك على إعداد صفحتك.</p></div><div className="faq-grid">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></section>

      <footer className="footer"><div className="shell footer-top"><Link className="brand" href="/"><BrandMark /><span><strong>كيو آر بالعربي</strong><small>كل نشاطك في كود واحد</small></span></Link><p>اجعل وصول عملائك إليك أسهل.</p><div className="footer-links"><a href="#features">المزايا</a><a href="#faq">الأسئلة الشائعة</a><Link href="/privacy">الخصوصية</Link><Link href="/terms">الشروط</Link></div></div><div className="shell footer-bottom"><span>© 2026 كيو آر بالعربي</span><span>qr.abokhaled.tech</span></div></footer>
    </main>
  );
}
