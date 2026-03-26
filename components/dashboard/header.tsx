"use client";

import { usePathname } from "next/navigation";
import { signOut } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/finance": "Finance",
  "/dashboard/grades": "Grades",
  "/dashboard/schedule": "Schedule",
  "/dashboard/tests": "Tests",
  "/dashboard/college": "College",
};

export function Header({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const title = pageTitles[pathname] ?? "Dashboard";

  return (
    <header className="flex h-14 items-center justify-between border-b border-ds-border bg-bg-base px-6" data-user-email={userEmail}>
      <h1 className="text-lg font-semibold text-text-heading">{title}</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-text-secondary">{userEmail}</span>
        <form action={signOut}>
          <Button variant="ghost" size="sm" className="text-text-secondary hover:text-text-heading">
            Sign out
          </Button>
        </form>
      </div>
    </header>
  );
}
