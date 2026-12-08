"use client";
import { useEffect, useState } from "react";
import { usePalette } from "@/features/palette/store/palette-provider";
export function Toast() {
  const feedback = usePalette((s) => s.feedback);
  const [dismissed, setDismissed] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setDismissed(feedback.sequence), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={feedback.sequence > dismissed ? "toast" : "sr-only"}
    >
      <span key={feedback.sequence}>{feedback.text}</span>
    </div>
  );
}
