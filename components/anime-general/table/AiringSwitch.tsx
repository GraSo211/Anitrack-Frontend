"use client";
import { useState } from "react";

export default function AiringSwitch({ onChange }: { onChange?: (value: string) => void }) {
  const [selected, setSelected] = useState<"all" | "following">("all");

  const handleSelect = (value: "all" | "following") => {
    setSelected(value);
    onChange?.(value);
  };


  const buttonClass = (active: boolean) => `
    relative z-10 h-8 px-3 rounded-lg text-caption font-medium whitespace-nowrap
    transition-colors duration-fast
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60
    ${active ? "text-text-primary" : "text-text-tertiary hover:text-text-secondary"}
  `;

  return (
    <div
      role="group"
      aria-label="Filtrar calendario"
      className="relative grid grid-cols-2 w-fit p-1 bg-bg-primary rounded-xl border border-border-default"
    >
      <div
        aria-hidden="true"
        className={`
          absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-bg-quaternary
          transition-transform duration-normal
          ${selected === "all" ? "translate-x-0" : "translate-x-full"}
        `}
      />

      <button
        type="button"
        aria-pressed={selected === "all"}
        onClick={() => handleSelect("all")}
        className={buttonClass(selected === "all")}
      >
        Todos los animes
      </button>

      <button
        type="button"
        aria-pressed={selected === "following"}
        onClick={() => handleSelect("following")}
        className={buttonClass(selected === "following")}
      >
        Animes que sigo
      </button>
    </div>
  );
}
