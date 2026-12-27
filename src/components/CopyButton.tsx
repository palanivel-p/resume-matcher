"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");

  useEffect(() => {
    if (state === "ready") return;
    const timer = setTimeout(() => setState("ready"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setState("copied"),
          () => setState("failed"),
        )
      }
      className="btn-secondary shrink-0 px-3 print:hidden"
    >
      <Icon name={state === "copied" ? "check" : "copy"} className="size-4" />
      <span aria-live="polite">{{ ready: "Copy", copied: "Copied", failed: "Couldn't copy" }[state]}</span>
    </button>
  );
}
