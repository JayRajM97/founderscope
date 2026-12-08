"use client";

import { useEffect, useState } from "react";

export const DESIGNS = [
  { id: "storybook", label: "Storybook" },
  { id: "board", label: "Classic" },
  { id: "sunny", label: "Pop-up" },
  { id: "pixel", label: "Pixel" },
] as const;

export type DesignId = (typeof DESIGNS)[number]["id"];
export const DESIGN_KEY = "fs-design";
/** What a first-time visitor sees. The page is server-rendered with this already applied. */
export const DEFAULT_DESIGN: DesignId = "storybook";

/**
 * Runs before first paint (see layout) so a saved choice never flashes the default theme.
 * "board" (Classic) is the stylesheet's base theme, so it means removing the attribute.
 */
export const DESIGN_BOOT_SCRIPT = `try{var d=localStorage.getItem("${DESIGN_KEY}"),h=document.documentElement;if(d==="board")delete h.dataset.design;else if(d==="storybook"||d==="sunny"||d==="pixel")h.dataset.design=d}catch(e){}`;

export default function DesignSwitcher() {
  const [design, setDesign] = useState<DesignId>(DEFAULT_DESIGN);

  useEffect(() => {
    const current = document.documentElement.dataset.design;
    setDesign(DESIGNS.some((d) => d.id === current) ? (current as DesignId) : "board");
  }, []);

  function change(next: DesignId) {
    setDesign(next);
    if (next === "board") delete document.documentElement.dataset.design;
    else document.documentElement.dataset.design = next;
    try {
      localStorage.setItem(DESIGN_KEY, next);
    } catch {
      /* storage blocked: the choice just won't persist */
    }
  }

  return (
    <label className="design-switch">
      <span className="sr-only">Design</span>
      <select value={design} onChange={(e) => change(e.target.value as DesignId)} aria-label="Design">
        {DESIGNS.map((d) => (
          <option key={d.id} value={d.id}>
            {d.label}
          </option>
        ))}
      </select>
    </label>
  );
}
