import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const httpUrl = z.string().url().refine((value) => /^https?:\/\//i.test(value), "يجب أن يبدأ الرابط بـ http أو https");

const businessSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  whatsapp: z.string().trim().max(30).regex(/^\d*$/).optional().or(z.literal("")),
  address: z.string().trim().max(200).optional().or(z.literal("")),
  maps_url: httpUrl.optional().or(z.literal("")),
  logo_url: httpUrl.optional().or(z.literal("")),
  theme_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#0f766e"),
  links: z.array(z.object({ title: z.string().min(1).max(80), platform: z.string().max(40).optional(), url: httpUrl })).max(10).default([]),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول أولًا" }, { status: 401 });

  const parsed = businessSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "تحقق من البيانات المدخلة", details: parsed.error.flatten() }, { status: 400 });

  const { links, ...businessInput } = parsed.data;
  const { data: business, error } = await supabase.from("businesses").insert({ owner_id: user.id, ...businessInput }).select("id, slug").single();

  if (error) {
    const message = error.code === "23505" ? "الرابط المختصر مستخدم، اختر رابطًا آخر" : error.message;
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (links.length > 0) {
    const { error: linksError } = await supabase.from("business_links").insert(links.map((link, index) => ({ ...link, business_id: business.id, sort_order: index })));
    if (linksError) return NextResponse.json({ error: linksError.message }, { status: 400 });
  }

  return NextResponse.json({ business, url: `/p/${business.slug}` }, { status: 201 });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول أولًا" }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "بيانات الطلب غير صالحة" }, { status: 400 }); }
  const parsed = businessSchema.extend({ id: z.string().uuid() }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "تحقق من البيانات المدخلة", details: parsed.error.flatten() }, { status: 400 });

  const { id, links, ...businessInput } = parsed.data;
  const { data: business, error } = await supabase.from("businesses").update(businessInput).eq("id", id).eq("owner_id", user.id).select("id, slug").maybeSingle();
  if (error) return NextResponse.json({ error: error.code === "23505" ? "الرابط المختصر مستخدم، اختر رابطًا آخر" : "تعذر تحديث النشاط" }, { status: 400 });
  if (!business) return NextResponse.json({ error: "النشاط غير موجود أو لا تملك صلاحية تعديله" }, { status: 404 });

  const { error: deleteLinksError } = await supabase.from("business_links").delete().eq("business_id", id);
  if (deleteLinksError) return NextResponse.json({ error: "تعذر تحديث روابط التواصل" }, { status: 400 });
  if (links.length > 0) {
    const { error: linksError } = await supabase.from("business_links").insert(links.map((link, index) => ({ ...link, business_id: id, sort_order: index })));
    if (linksError) return NextResponse.json({ error: "تعذر تحديث روابط التواصل" }, { status: 400 });
  }
  return NextResponse.json({ business, url: `/p/${business.slug}` });
}
