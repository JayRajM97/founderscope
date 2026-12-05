"use client";

import { useEffect, useState } from "react";

export const DESIGNS = [
  { id: "board", label: "Default" },
  { id: "storybook", label: "Storybook" },
] as const;

export type DesignId = (typeof DESIGNS)[number]["id"];
export const DESIGN_KEY = "fs-design";

/** Runs before first paint (see layout) so the saved design never flashes the wrong theme. */
export const DESIGN_BOOT_SCRIPT = `try{var d=localStorage.getItem("${DESIGN_KEY}");if(d==="storybook")document.documentElement.dataset.design=d}catch(e){}`;

export default function DesignSwitcher() {
  const [design, setDesign] = useState<DesignId>("board");

  useEffect(() => {
    setDesign(document.documentElement.dataset.design === "storybook" ? "storybook" : "board");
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
