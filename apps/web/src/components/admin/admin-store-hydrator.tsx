"use client";

import { useEffect } from "react";
import { useAdminStore } from "@/stores/use-admin-store";

type Props = {
  admin?: {
    id: string;
    email: string;
    name: string;
    roleId?: string;
    roleKey?: string;
    roleName?: string;
    roleIsSystem?: boolean;
    status?: string;
  } | null;
};

export function AdminStoreHydrator({ admin }: Props) {
  const setUser = useAdminStore(state => state.setUser);

  useEffect(() => {
    if (admin) {
      setUser(admin);
    }
  }, [admin, setUser]);

  return null;
}
