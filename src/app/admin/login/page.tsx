import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function AdminLogin() {
  const s = await getSession();
  if (s && s.role !== "customer") redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="w-full max-w-sm">
        <Image src="/assets/brand/lockup-ivory.png" alt="ARABIC SCENTS" width={1878} height={1294} className="mx-auto mb-10 h-auto w-48" priority />
        <h1 className="mb-8 text-center text-[0.7rem] uppercase tracking-[0.3em] text-champagne">Store administration</h1>
        <LoginForm />
      </div>
    </main>
  );
}
