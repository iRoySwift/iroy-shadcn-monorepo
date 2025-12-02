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

  const { loginPath, isLoginPage } = useMemo(() => {
    const segments = pathname.split("/").filter(Boolean);
    const currentLocale = segments[0] ?? "zh";
    const login = `/${currentLocale}/login`;
    return {
      loginPath: login,
      isLoginPage: pathname === login,
    };
  }, [pathname]);

  useEffect(() => {
    if (status === "loading") return;
    const hasSessionError = (data as { error?: string } | null)?.error;
    if ((status === "unauthenticated" || hasSessionError) && !isLoginPage) {
      signOut({ callbackUrl: loginPath });
    }
  }, [status, data, isLoginPage, loginPath]);

  return <>{children}</>;
}
