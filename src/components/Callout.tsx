import type { ReactNode } from "react";
import {
  AlertTriangleIcon,
  BookmarkIcon,
  CheckSquareIcon,
  InfoIcon,
} from "./Icons";

export type CalloutType = "key-point" | "clinical-note" | "caution" | "exam-tip";

const config: Record<
  CalloutType,
  {
    label: string;
    container: string;
    heading: string;
    Icon: typeof InfoIcon;
  }
> = {
  "key-point": {
    label: "Key point",
    container: "border-l-4 border-primary bg-primary-tint",
    heading: "text-primary",
    Icon: BookmarkIcon,
  },
  "clinical-note": {
    label: "Clinical note",
    container: "border-l-4 border-info bg-info-tint",
    heading: "text-info",
    Icon: InfoIcon,
  },
  caution: {
    label: "Caution",
    container: "border-l-4 border-warning bg-warning-tint",
    heading: "text-warning",
    Icon: AlertTriangleIcon,
  },
  "exam-tip": {
    label: "Exam tip",
    container: "border-l-4 border-success bg-success-tint",
    heading: "text-success",
    Icon: CheckSquareIcon,
  },
};

export function Callout({
  type,
  title,
  children,
  className = "",
}: {
  type: CalloutType;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const { label, container, heading, Icon } = config[type];
  return (
    <aside
      className={`border border-border border-l-4 px-5 py-4 ${container} ${className}`}
    >
      <div className={`mb-2 flex items-center gap-2 text-sm font-semibold ${heading}`}>
        <Icon width={18} height={18} />
        <span>{title ?? label}</span>
      </div>
      <div className="text-[15px] leading-relaxed text-text-primary">
        {children}
      </div>
    </aside>
  );
}
