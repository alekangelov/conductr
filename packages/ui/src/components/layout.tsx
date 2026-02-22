import { Bot, Cpu, Hashtag, Info, Settings } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AppSidebar, type NavItem } from "@/components/app-sidebar";

const items: NavItem[] = [
  {
    label: "Conversations",
    icon: <HugeiconsIcon icon={Hashtag} size={18} />,
    href: "/crews",
  },
  {
    label: "Structures",
    icon: <HugeiconsIcon icon={Bot} size={18} />,
    href: "/agents",
  },
  {
    label: "Models",
    icon: <HugeiconsIcon icon={Cpu} size={18} />,
    href: "/models",
  },
];

const footer: NavItem[] = [
  {
    label: "Settings",
    icon: <HugeiconsIcon icon={Settings} size={18} />,
    href: "/settings",
  },
  {
    label: "About",
    icon: <HugeiconsIcon icon={Info} size={18} />,
    href: "/about",
  },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[calc(100dvh-var(--spacing)*12)]">
      <AppSidebar items={items} footer={footer} />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
