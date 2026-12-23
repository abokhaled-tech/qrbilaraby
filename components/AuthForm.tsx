"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "register" | "login" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setMessage("");
    const supabase = createClient();
    const result = mode === "register"
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (result.error) return setMessage(result.error.message);
    if (!result.data.session) return setMessage("تم إنشاء الحساب. فعّل الدخول الفوري من Supabase أو تحقق من بريدك الإلكتروني ثم سجّل الدخول.");
    window.location.href = mode === "register" ? "/create" : "/dashboard";
  }

  return <main className="simple-page"><form className="simple-card auth-form" onSubmit={submit}><span className="simple-kicker">كيو آر بالعربي</span><h1>{mode === "register" ? "أنشئ حسابك بالبريد" : "تسجيل الدخول"}</h1>{mode === "register" && <label>الاسم الكامل<input autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} required /></label>}<label>البريد الإلكتروني<input autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>كلمة المرور<input autoComplete={mode === "register" ? "new-password" : "current-password"} type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{message && <p className="auth-message">{message}</p>}<button className="button button-primary" disabled={loading}>{loading ? "جارٍ التنفيذ..." : mode === "register" ? "إنشاء الحساب والبدء" : "دخول وإنشاء صفحتي"}</button><Link className="auth-switch" href={mode === "register" ? "/login" : "/register"}>{mode === "register" ? "لديك حساب؟ تسجيل الدخول" : "ليس لديك حساب؟ إنشاء حساب"}</Link><Link className="auth-home" href="/">العودة للرئيسية</Link></form></main>;
}
