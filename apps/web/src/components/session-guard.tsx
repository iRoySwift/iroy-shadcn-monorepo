"use client";

import { useEffect, useMemo } from "react";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

type Props = {
  children: React.ReactNode;
};

export function SessionGuard({ children }: Props) {
  const { status, data } = useSession();
  const pathname = usePathname();

  const { loginPath, isAuthPage } = useMemo(() => {
    const segments = pathname.split("/").filter(Boolean);
    const currentLocale = segments[0] ?? "zh";
    const login = `/${currentLocale}/signin`;
    const signup = `/${currentLocale}/signup`;
    return {
      loginPath: login,
      isAuthPage: pathname === login || pathname === signup,
    };
  }, [pathname]);

  useEffect(() => {
    if (status === "loading" || isAuthPage) return;
    const hasSessionError = (data as { error?: string } | null)?.error;
    if (status === "unauthenticated" || hasSessionError) {
      signOut({ callbackUrl: loginPath });
    }
  }, [status, data, isAuthPage, loginPath]);

  return <>{children}</>;
}
