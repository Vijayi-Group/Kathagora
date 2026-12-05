"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession } from "@/lib/auth";
import { getAdminPassword, safeEqual } from "@/lib/auth-token";

export type LoginState = { error: string | null; attempt: number };

function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

export async function login(
  prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const expected = getAdminPassword();
  if (!expected) {
    return {
      error: "ADMIN_PASSWORD is not configured on the server. Add it in Vercel → Settings → Environment Variables.",
      attempt: prev.attempt + 1,
    };
  }

  const password = String(formData.get("password") ?? "");
  if (!password || !(await safeEqual(password, expected))) {
    // Slow down guessing.
    await new Promise((r) => setTimeout(r, 650));
    return { error: "That password doesn’t open this door.", attempt: prev.attempt + 1 };
  }

  await createSession();
  redirect(safeNext(formData.get("next")));
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}
