"use client";
import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { useNow } from "@/components/shared/countdown";
import { cn } from "@/lib/utils";

const LENGTH = 6;

/** Six single-digit boxes. Numeric keyboard, auto-advance, backspace goes back, paste fills every box. */
export function OtpInput({
  value,
  onChange,
  length = LENGTH,
  label = "Verification code",
  error,
  invalid,
  disabled,
  autoFocus,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  label?: string;
  error?: string;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");
  const isInvalid = invalid || !!error;

  const focusAt = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();
  const commit = (next: string[]) => onChange(next.join("").slice(0, length));

  /** Writes `chunk` (digits only) starting at box `start`; returns the index to focus next. */
  const fill = (start: number, chunk: string) => {
    const clean = chunk.replace(/\D/g, "");
    if (!clean) return start;
    const next = [...digits];
    let i = start;
    for (const ch of clean) {
      if (i >= length) break;
      next[i] = ch;
      i += 1;
    }
    commit(next);
    return i;
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <p id="otp-label" className="text-sm font-semibold">{label}</p>
      <div role="group" aria-labelledby="otp-label" className="flex gap-2">
        {digits.map((d, i) => (
          <Input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            value={d}
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={length}
            disabled={disabled}
            autoFocus={autoFocus && i === 0}
            aria-label={`Digit ${i + 1} of ${length}`}
            aria-invalid={isInvalid}
            className="h-12 min-w-0 flex-1 px-0 text-center text-xl font-bold"
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "");
              if (!raw) {
                const next = [...digits];
                next[i] = "";
                commit(next);
                return;
              }
              // One typed digit replaces the box; several (autofill / paste) spread forward.
              const chunk = raw.length > 1 ? raw : raw.slice(-1);
              const nextIndex = fill(i, chunk);
              focusAt(nextIndex);
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace") {
                if (digits[i]) return; // onChange clears this box
                e.preventDefault();
                const next = [...digits];
                next[i - 1] = "";
                if (i > 0) { commit(next); focusAt(i - 1); }
              } else if (e.key === "ArrowLeft") { e.preventDefault(); focusAt(i - 1); }
              else if (e.key === "ArrowRight") { e.preventDefault(); focusAt(i + 1); }
            }}
            onPaste={(e) => {
              e.preventDefault();
              const text = e.clipboardData.getData("text");
              const nextIndex = fill(text.replace(/\D/g, "").length >= length ? 0 : i, text);
              focusAt(nextIndex);
            }}
          />
        ))}
      </div>
      {error && <span role="alert" className="text-xs font-medium text-destructive">{error}</span>}
    </div>
  );
}

/** Countdown for a "Resend code" button. `start(seconds)` restarts it. Begins running because a code was just sent. */
export function useResendCooldown(initialSeconds = 60) {
  const now = useNow();
  const [end, setEnd] = useState(() => Date.now() + initialSeconds * 1000);
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  return { left, start: (seconds = initialSeconds) => setEnd(Date.now() + seconds * 1000) };
}
