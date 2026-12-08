"use client";

import { useSyncExternalStore } from "react";

/** Follows the `data-design` attribute on <html>, which the design dropdown flips. */
function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-design"] });
  return () => mo.disconnect();
}

export function useDesign(): string {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.design ?? "board",
    () => "storybook", // matches the server-rendered default (see DEFAULT_DESIGN)
  );
}
