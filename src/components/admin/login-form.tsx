"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Eye, EyeOff, KeyRound } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { login, type LoginState } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const initial: LoginState = { error: null, attempt: 0 };

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="mt-10 space-y-5">
      <input type="hidden" name="next" value={next} />
      <div key={state.attempt} className={cn(state.error && "animate-shake")}>
        <label htmlFor="password" className="mb-2 block text-[0.78rem] font-medium text-ink-soft">
          Password
        </label>
        <div className="group relative">
          <KeyRound className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-accent" />
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            autoFocus
            required
            placeholder="••••••••••"
            aria-invalid={Boolean(state.error)}
            className={cn(
              "h-13 w-full rounded-2xl border bg-elevated/60 pr-12 pl-11 text-[0.95rem] text-ink outline-none transition-all duration-300 placeholder:text-muted/50 focus:bg-elevated focus:ring-4",
              state.error
                ? "border-danger focus:ring-danger/15"
                : "border-line hover:border-line-strong focus:border-accent focus:ring-accent-soft",
            )}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:text-ink"
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <AnimatePresence>
          {state.error && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pt-2 text-[0.8rem] text-danger"
              role="alert"
            >
              {state.error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <Button type="submit" size="lg" loading={pending} className="group w-full">
        {pending ? "Opening the desk…" : "Enter the desk"}
        {!pending && <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />}
      </Button>
    </form>
  );
}
