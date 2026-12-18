"use client";

import { useId, useState, type ReactNode } from "react";
import { MinusIcon, PlusIcon } from "./Icons";

export interface AccordionItem {
  id: string;
  title: string;
  meta?: string;
  content: ReactNode;
}

export function Accordion({
  items,
  defaultOpenId,
  className = "",
}: {
  items: AccordionItem[];
  defaultOpenId?: string;
  className?: string;
}) {
  const baseId = useId();
  const [openIds, setOpenIds] = useState<string[]>(
    defaultOpenId ? [defaultOpenId] : []
  );

  const toggle = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className={`border-t border-border ${className}`}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `${baseId}-panel-${item.id}`;
        const buttonId = `${baseId}-btn-${item.id}`;

        return (
          <div key={item.id} className="border-b border-border">
            <h3 className="font-sans text-base font-semibold">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex min-h-[52px] w-full items-center justify-between gap-4 px-1 py-3 text-left text-text-primary transition-colors duration-150 ease-out hover:text-primary"
              >
                <span className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                  <span>{item.title}</span>
                  {item.meta && (
                    <span className="text-xs font-normal text-text-secondary">
                      {item.meta}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-primary">
                  {isOpen ? (
                    <MinusIcon width={18} height={18} />
                  ) : (
                    <PlusIcon width={18} height={18} />
                  )}
                </span>
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="pb-5 pt-1 text-[15px] leading-relaxed text-text-primary"
              >
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
