import React, { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { Button } from "@/components/ui/button";
import { ExternalLink, User } from "lucide-react";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { ProfileMenu } from "./ProfileMenu";
import { useLanguage } from "@/hooks/use-language";
import { Link } from "wouter";
import { SessionGuard } from "@/components/admin/SessionGuard";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface DashboardLayoutProps {
  children: React.ReactNode;
  location: string;
}

export function DashboardLayout({ children, location }: DashboardLayoutProps) {
  // State management for sidebar
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Language and translation hook
  const { t } = useLanguage();

  // Fetch current user data with caching
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/user"],
    retry: false,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes to reduce unnecessary refetches
  });

  // Toggle sidebar collapse handler
  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);

  // Log re-renders for debugging purposes
  useEffect(() => {
    console.log("DashboardLayout re-rendered", {
      user,
      sidebarCollapsed,
      location,
      timestamp: new Date().toISOString(), // Add timestamp for tracking
    });
  }, [user, sidebarCollapsed, location]);

  return (
    <SessionGuard>
      <div className="min-h-screen bg-zinc-50 flex fixed inset-0 overflow-hidden">
        {/* Sidebar component */}
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
          location={location}
        />

        {/* Main content area */}
        <div
          className={`flex-1 flex flex-col transition-all duration-300 ${
            sidebarCollapsed ? "ml-[80px]" : "ml-[250px]"
          } overflow-hidden`}
        >
          {/* Header section */}
          <header className="h-16 px-4 border-b flex items-center justify-between bg-white shadow-sm flex-shrink-0">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-zinc-800">
                {t("admin.dashboard.title", "Admin Dashboard")}
              </h1>
              {!isLoading && user && (
                <div className="flex items-center space-x-2 text-sm text-zinc-600">
                  <User size={16} />
                  <span className="font-medium">ID: {user.id}</span>
                  <span>|</span>
                  <span className="font-medium">@{user.username}</span>
                  {user.fullName && (
                    <>
                      <span>|</span>
                      <span className="font-medium">{user.fullName}</span>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <LanguageSwitcher variant="compact" showLabel={false} />
              <Link href="/">
                <Button variant="outline" size="sm" className="gap-2">
                  <ExternalLink size={18} />
                  <span>{t("admin.viewSite", "View Site")}</span>
                </Button>
              </Link>
              <ProfileMenu />
            </div>
          </header>

          {/* Main content */}
          <main className="flex-1 p-6 overflow-auto">{children}</main>
        </div>
      </div>
    </SessionGuard>
  );
}