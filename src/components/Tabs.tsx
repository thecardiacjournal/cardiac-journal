"use client";

import { useId, useState, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export function Tabs({
  items,
  defaultTabId,
  ariaLabel = "Section tabs",
}: {
  items: TabItem[];
  defaultTabId?: string;
  ariaLabel?: string;
}) {
  const baseId = useId();
  const [activeId, setActiveId] = useState(defaultTabId ?? items[0]?.id);
  const activeTab = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-wrap gap-6 border-b border-border"
      >
        {items.map((item) => {
          const isSelected = item.id === activeTab?.id;
          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              onClick={() => setActiveId(item.id)}
              className={`-mb-px min-h-[44px] border-b-2 pb-2.5 pt-2 text-base font-semibold transition-colors duration-150 ease-out ${
                isSelected
                  ? "border-primary text-primary"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {activeTab && (
        <div
          id={`${baseId}-panel-${activeTab.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeTab.id}`}
          className="pt-6"
        >
          {activeTab.content}
        </div>
      )}
    </div>
  );
}
