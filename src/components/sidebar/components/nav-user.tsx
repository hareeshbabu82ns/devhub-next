"use client";

import { signOut } from "@/lib/auth/actions";
import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSession } from "next-auth/react";
import { clearOfflinePacks } from "@/lib/offline-packs";
import { avatarAltName } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { APP_VERSION } from "@/config/version";

export function NavUser() {
  const { isMobile } = useSidebar();
  const router = useRouter();
  const session = useSession();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground min-h-12 touch-manipulation transition-all duration-300 rounded-2xl hover:bg-primary/5 active:scale-[0.98]"
            >
              <Avatar className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl shrink-0 group-data-[collapsible=icon]:size-9 shadow-sm transition-transform duration-300 group-hover:scale-105">
                <AvatarImage
                  src={session?.data?.user.image}
                  alt={session?.data?.user.name || ""}
                />
                <AvatarFallback className="rounded-xl bg-primary/10 text-primary font-bold">
                  {avatarAltName(session?.data?.user.name || "")}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight min-w-0 ml-1 group-data-[collapsible=icon]:hidden">
                <span className="truncate font-bold text-foreground">
                  {session?.data?.user.name
                    ? session?.data?.user.name
                    : "User Not Found"}
                </span>
                <span className="truncate text-xs text-muted-foreground font-medium">
                  {session?.data?.user.email}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-2 py-2 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg shrink-0">
                  <AvatarImage
                    src={session?.data?.user.image}
                    alt={session?.data?.user.name || ""}
                  />
                  <AvatarFallback className="rounded-lg">
                    {avatarAltName(session?.data?.user.name || "")}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                  <span className="truncate font-semibold">
                    {session?.data?.user.name
                      ? session?.data?.user.name
                      : "User Not Found"}
                  </span>
                  <span className="truncate text-xs">
                    {session?.data?.user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem className="min-h-10 touch-manipulation">
                <Sparkles className="mr-2 h-4 w-4 shrink-0" />
                <span className="truncate">
                  Version: {APP_VERSION}
                </span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => router.push("/settings")}
                className="min-h-10 touch-manipulation"
              >
                <BadgeCheck className="mr-2 h-4 w-4 shrink-0" />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-10 touch-manipulation">
                <CreditCard className="mr-2 h-4 w-4 shrink-0" />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-10 touch-manipulation">
                <Bell className="mr-2 h-4 w-4 shrink-0" />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={async () => {
                // the next person here has no business with what was kept
                await clearOfflinePacks().catch(() => {});
                await signOut();
                router.push("/");
              }}
              className="min-h-10 touch-manipulation"
            >
              <LogOut className="mr-2 h-4 w-4 shrink-0" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
