import { create } from "zustand";

type AdminUser = {
  id: string;
  email: string;
  name: string;
  roleId?: string;
  roleKey?: string;
  roleName?: string;
  roleIsSystem?: boolean;
  status?: string;
};

type AdminStore = {
  user?: AdminUser;
  setUser: (user: AdminUser) => void;
  clear: () => void;
};

export const useAdminStore = create<AdminStore>(set => ({
  user: undefined,
  setUser: user => set({ user }),
  clear: () => set({ user: undefined }),
}));
