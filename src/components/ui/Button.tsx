import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// Figma "Button / Outline" (28:8): 56px tall, 32px padding, 1px ink border, Courier label, fills ink on hover.
// States: default · hover (ink fill) · focus (2px outline, global) · disabled (dashed border, muted, not clickable).
const BASE = "btn min-w-11 gap-2 aria-disabled:border-dashed aria-disabled:text-muted aria-disabled:hover:bg-transparent aria-disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted disabled:hover:bg-transparent disabled:cursor-not-allowed";

type Common = { children: ReactNode; className?: string };
type AsLink = Common & { href: string } & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">;
type AsButton = Common & { href?: undefined } & Omit<ComponentProps<"button">, "className" | "children">;

/** Outline button. Pass `href` for a link (next/link), otherwise renders a <button type="button">. */
export function Button(props: AsLink | AsButton) {
  if (props.href !== undefined) {
    const { children, className = "", ...rest } = props;
    return (
      <Link className={`${BASE} ${className}`} {...rest}>
        {children}
      </Link>
    );
  }
  const { children, className = "", type = "button", ...rest } = props;
  return (
    <button type={type} className={`${BASE} ${className}`} {...rest}>
      {children}
    </button>
  );
}
