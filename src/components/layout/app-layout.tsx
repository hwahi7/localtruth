
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Chrome,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  User,
  Loader2,
  Scan,
  Search,
} from "lucide-react";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useAuth, useUser } from "@/firebase";
import { signOut } from "firebase/auth";
import { useLanguage } from "@/context/language-context";
import { Input } from "../ui/input";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const { t } = useLanguage();

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
      router.push("/login");
    }
  };

  const isAuthPage = pathname.includes("/login") || pathname.includes("/signup");

  React.useEffect(() => {
    if (!isUserLoading && !user && !isAuthPage) {
      router.push(`/login`);
    }
  }, [isUserLoading, user, isAuthPage, router]);


  if ((isUserLoading || !user) && !isAuthPage) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <Sidebar className="bg-sidebar border-r border-sidebar-border">
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Image src="/logo.png" alt="LocalTruth Logo" width={32} height={32} />
            <div className="flex flex-col">
                <span className="font-headline text-lg font-semibold leading-none">LocalTruth</span>
                <span className="text-xs text-muted-foreground">v1.0.0</span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname.endsWith("/")}
                tooltip={t('AppLayout.dashboardTooltip')}
              >
                <Link href="/">
                  <LayoutDashboard />
                  <span>{t('AppLayout.dashboard')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname.endsWith("/scan")}
                tooltip={'Scan History'}
              >
                <Link href="#">
                  <Scan />
                  <span>Scan History</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname.endsWith("/sources")}
                tooltip={'Sources Credibility'}
              >
                <Link href="#">
                  <Shield />
                  <span>Sources Credibility</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname.endsWith("/settings")}
                tooltip={t('AppLayout.settings')}
              >
                <Link href="/settings">
                  <Settings />
                  <span>{t('AppLayout.settings')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname.endsWith("/help")}
                tooltip={'Help & About'}
              >
                <Link href="#">
                  <HelpCircle />
                  <span>Help & About</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            <Button variant="ghost" className="w-full justify-start p-2 h-auto">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL || "https://picsum.photos/seed/1/100/100"} data-ai-hint="person" alt={user?.displayName || "User"} />
                    <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start text-sm">
                    <span className="font-medium text-sidebar-foreground">{user?.displayName || user?.email}</span>
                  </div>
                </div>
            </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="bg-background">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
            <div className="flex items-center gap-2 md:hidden">
              <SidebarTrigger />
              <div className="flex items-center gap-2">
                <Image src="/logo.png" alt="LocalTruth Logo" width={28} height={28} />
                <span className="font-headline text-md font-semibold">LocalTruth</span>
              </div>
            </div>
            
            <div className="flex-1">
                <form className="hidden md:block">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search..." className="w-full max-w-sm pl-9 bg-muted/50" />
                    </div>
                </form>
            </div>

            <div className="flex items-center gap-4">
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <Bell className="h-5 w-5" />
                            <span className="sr-only">Notifications</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>No new notifications</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="p-0 h-auto">
                         <Avatar className="h-8 w-8">
                            <AvatarImage src={user?.photoURL || "https://picsum.photos/seed/1/100/100"} data-ai-hint="person" alt={user?.displayName || "User"} />
                            <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
                          </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end">
                      <DropdownMenuLabel>{t('AppLayout.myAccount')}</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <Link href="/profile">
                          <DropdownMenuItem>
                            <User className="mr-2 h-4 w-4" />
                            <span>{t('AppLayout.profile')}</span>
                          </DropdownMenuItem>
                        </Link>
                        <Link href="/settings">
                            <DropdownMenuItem>
                                <Settings className="mr-2 h-4 w-4" />
                                <span>{t('AppLayout.settings')}</span>
                            </DropdownMenuItem>
                        </Link>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>{t('AppLayout.logout')}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
        <main className="p-4 md:p-6 lg:p-8">
            {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

