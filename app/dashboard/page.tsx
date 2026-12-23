import Link from "next/link";
import { redirect } from "next/navigation";
import BusinessEditor, { type EditableBusiness } from "@/components/BusinessEditor";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("businesses")
    .select("id, name, slug, description, logo_url, phone, whatsapp, address, maps_url, theme_color, is_active, business_links(id, title, platform, url, sort_order, is_active), business_products(id, name, description, price, image_url, sort_order, is_active)")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  const businesses = (data || []) as unknown as EditableBusiness[];

  return (
    <main dir="rtl" className="dashboard-page">
      <header className="dashboard-header shell">
        <Link href="/" className="brand"><span className="brand-mark"><i /><i /><i /><i /></span><span><strong>كيو آر بالعربي</strong><small>صفحتك التجارية في مكان واحد</small></span></Link>
        <div className="dashboard-header-actions"><span className="dashboard-email">{user.email}</span><Link href="/create" className="button button-primary button-small">+ نشاط جديد</Link><Link href="/" className="dashboard-back">الرئيسية</Link></div>
      </header>
      <section className="dashboard-content shell">
        <div className="dashboard-intro"><div><span className="section-kicker">لوحة التحكم</span><h1>أدر صفحات نشاطك بسهولة</h1><p>حدّث بياناتك وروابطك في أي وقت، وسيبقى نفس رابط QR صالحًا دون إعادة طباعته.</p></div><div className="dashboard-stat"><strong>{businesses.length}</strong><span>صفحة نشاط</span></div></div>
        {businesses.length === 0 ? <div className="empty-dashboard"><h2>لم تنشئ صفحة بعد</h2><p>ابدأ بإنشاء صفحة نشاطك الأولى، ثم شارك رابطها أو رمز QR مع عملائك.</p><Link href="/create" className="button button-primary">إنشاء صفحة النشاط</Link></div> : <div className="dashboard-grid">{businesses.map((business) => <BusinessEditor key={business.id} business={business} />)}</div>}
      </section>
    </main>
  );
}
