import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { LoginScene } from "@/components/admin/login-scene";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Sign in" };

async function NextField({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : "/admin"} />;
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      <div aria-hidden className="grain" />
      <LoginScene />
      <div className="relative flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <Logo className="mb-14 lg:hidden" />
          <p className="eyebrow mb-4">The writers’ desk</p>
          <h1 className="font-display text-[2.7rem] leading-[1.02] tracking-[-0.03em] text-ink">
            Welcome back, <span className="text-accent italic">storyteller</span>.
          </h1>
          <p className="mt-4 font-serif text-[1.08rem] leading-relaxed text-ink-soft italic">
            Sign in to write, edit and publish stories.
          </p>
          <Suspense fallback={<LoginForm next="/admin" />}>
            <NextField searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
