"use client";

import { useState } from "react";

/**
 * Copies the current address, which already carries the result inputs.
 * Clipboard access needs a secure page; GitHub Pages and Cloudflare Pages
 * both serve HTTPS. If the copy fails, say so instead of pretending.
 */
export function CopyLinkButton() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setState("copied");
      window.setTimeout(() => setState("idle"), 2500);
    } catch {
      setState("failed");
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={copy}
        className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium hover:bg-neutral-50"
      >
        Copy link to this estimate
      </button>
      <span role="status" aria-live="polite" className="text-xs text-neutral-600">
        {state === "copied"
          ? "Link copied."
          : state === "failed"
            ? "Could not copy. Use the address bar."
            : ""}
      </span>
    </span>
  );
}
