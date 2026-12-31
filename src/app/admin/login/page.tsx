import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LoginForm from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Masuk CMS",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/admin/dashboard");

  return (
    <div className="grid min-h-screen place-items-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2 text-xl font-bold text-slate-900">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-white">
            W
          </span>
          Web22cen CMS
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-lg font-bold text-slate-900">Masuk ke panel admin</h1>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Gunakan akun admin yang dibuat saat instalasi.
          </p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
