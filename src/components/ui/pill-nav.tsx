import Link from "next/link";

import { cn } from "@/lib/utils";

export type PillNavItem = {
  href: string;
  label: string;
  active: boolean;
};

/**
 * URL-driven filter or tab row. Because each option is a real link, the state
 * is shareable, works without JavaScript and renders on the server.
 */
export function PillNav({ items, label, className }: { items: PillNavItem[]; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex flex-wrap gap-2.5">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              scroll={false}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "inline-flex h-11 items-center rounded-full border-2 border-foreground px-5 font-display text-base font-semibold transition-[transform,box-shadow] motion-reduce:transition-none",
                item.active
                  ? "bg-foreground text-background"
                  : "bg-card text-foreground shadow-sticker-sm hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-sticker",
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
