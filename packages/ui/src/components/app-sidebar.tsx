"use client";

import type * as React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Link } from "react-router";

export type NavItem = {
  label: string;
  icon?: React.ReactNode;
  href?: string;
  isActive?: boolean;
  items?: NavItem[];
};

type AppSidebarProps = {
  items: NavItem[];
  footer?: NavItem[];
};

function NavSubItems({ items }: { items: NavItem[] }) {
  return (
    <>
      {items.map((item) =>
        item.items?.length ? (
          <DropdownMenuSub key={item.label}>
            <DropdownMenuSubTrigger>
              {item.icon}
              <span>{item.label}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <NavSubItems items={item.items} />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        ) : (
          <DropdownMenuItem
            key={item.label}
            render={item.href ? <Link to={item.href} /> : undefined}
          >
            {item.icon}
            <span>{item.label}</span>
          </DropdownMenuItem>
        ),
      )}
    </>
  );
}

function NavIcon({ item }: { item: NavItem }) {
  const button = (
    <button
      type="button"
      aria-label={item.label}
      className={cn(
        "flex size-10 items-center justify-center rounded-md transition-colors",
        item.isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      {item.icon}
    </button>
  );

  if (item.items?.length) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger render={button} />
        <DropdownMenuContent side="right" sideOffset={8} align="start">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <NavSubItems items={item.items} />
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          item.href ? (
            <Link to={item.href} aria-label={item.label}>
              {button}
            </Link>
          ) : (
            button
          )
        }
      />
      <TooltipContent side="right" sideOffset={8}>
        {item.label}
      </TooltipContent>
    </Tooltip>
  );
}

export function AppSidebar({ items, footer }: AppSidebarProps) {
  return (
    <aside className="flex h-full w-14 flex-col items-center border-r border-sidebar-border bg-sidebar py-2">
      <nav className="flex flex-1 flex-col items-center gap-1 w-full px-2">
        {items.map((item) => (
          <NavIcon key={item.label} item={item} />
        ))}
      </nav>

      {!!footer?.length && (
        <div className="flex flex-col items-center gap-1 w-full px-2 pb-1">
          <div className="w-6 h-px bg-sidebar-border mb-1" />
          {footer.map((item) => (
            <NavIcon key={item.label} item={item} />
          ))}
        </div>
      )}
    </aside>
  );
}
