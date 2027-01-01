"use client";

import * as React from "react";

import { NavMain } from "@/components/sidebar/components/nav-main";
import { NavUser } from "@/components/sidebar/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { BaseHeader } from "./components/base-header";
import { Icons } from "../utils/icons";
import { cn } from "@/lib/utils";
import { useSidebarMinimized } from "@/hooks/use-config";
import { APP_VERSION } from "@/config/version";
import { useSession } from "next-auth/react";
import { Library, Orbit, Sparkles, Telescope } from "lucide-react";
import type { NavItemProps } from "./components/nav-main";

const getNavItems = (isAdmin: boolean): NavItemProps[] => {
  const baseNavItems: NavItemProps[] = [
    {
      title: "Dashboard",
      path: "/dashboard",
      icon: <Icons.home className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Library",
      path: "/entities",
      excludeSearchParams: ["type"],
      icon: <Library className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Gods",
      path: "/entities?type=GOD&offset=0",
      activeSearchParams: { type: "GOD" },
      icon: <Icons.god className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Authors",
      path: "/entities?type=AUTHOR&offset=0",
      activeSearchParams: { type: "AUTHOR" },
      icon: <Icons.artist className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Ask AI",
      path: "/ask",
      icon: <Sparkles className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Universe",
      path: "/universe",
      exact: true,
      icon: <Orbit className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Canon",
      path: "/universe/canon",
      icon: <Telescope className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Dictionary",
      path: "/dictionary",
      icon: <Icons.dictionary className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Assets",
      path: "/assets",
      icon: <Icons.assetsExplorer className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Scraper",
      path: "/scraper",
      icon: <Icons.scraper className="size-4 stroke-2 text-inherit" />,
    },
    {
      title: "Sanscript",
      path: "#",
      icon: <Icons.sanscript className="size-4 stroke-2 text-inherit" />,
      isActive: true,
      items: [
        {
          title: "Editor",
          path: "/sanscript?tab=editor",
          activeSearchParams: { tab: "editor" },
        },
        {
          title: "Converter",
          path: "/sanscript?tab=transConv",
          activeSearchParams: { tab: "transConv" },
        },
        {
          title: "Utils",
          path: "/sanscript?tab=utils",
          activeSearchParams: { tab: "utils" },
        },
      ],
    },
  ];

  // Add admin-only menu items
  if (isAdmin) {
    baseNavItems.push({
      title: "Admin",
      path: "#",
      icon: <Icons.users className="size-4 stroke-2 text-inherit" />,
      isActive: true,
      items: [
        {
          title: "Users",
          path: "/admin/users",
        },
        {
          title: "Settings",
          path: "/admin/settings",
        },
      ],
    });
  }

  // Add settings at the end
  baseNavItems.push({
    title: "Settings",
    path: "#",
    icon: <Icons.settings className="size-4 stroke-2 text-inherit" />,
    isActive: true,
    items: [
      {
        title: "Profile",
        path: "/settings/profile",
      },
      {
        title: "General",
        path: "/settings/general",
      },
      {
        title: "AI",
        path: "/settings/ai",
      },
      {
        title: "Security",
        path: "/settings/security",
      },
      {
        title: "Advanced",
        path: "/settings/advanced",
      },
    ],
  });

  return baseNavItems;
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const session = useSession();
  const isAdmin = session?.data?.user?.role === "ADMIN";

  const navItems = React.useMemo(() => getNavItems(isAdmin), [isAdmin]);

  return (
    <Sidebar collapsible="icon" variant="floating" {...props}>
      <SidebarHeader className="border-b border-sidebar-border/50">
        <BaseHeader />
      </SidebarHeader>
      <SidebarContent className="gap-0 py-2">
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/50 mt-auto py-2">
        <NavUser />
        {/* also in the narrow sidebar: tells which release is running */}
        <p
          className="truncate text-center font-mono text-[11px] leading-none text-muted-foreground"
          title={`DevHub ${APP_VERSION}`}
        >
          <span className="group-data-[collapsible=icon]:hidden">DevHub </span>
          {APP_VERSION}
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
