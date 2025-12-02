"use client";
import type { ComponentProps, ComponentType, SVGProps } from "react";
import {
  BookOpen,
  ChevronRightIcon,
  Search,
  SquareTerminal,
} from "@iroy/ui/icons";
import * as Icons from "@iroy/ui/icons";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@iroy/ui/components/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@iroy/ui/components/collapsible";
import { Label } from "@iroy/ui/components/label";
import { TeamSwitcher } from "./team-switcher";
import { NavUser } from "./nav-user";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { useAdminStore } from "@/stores/use-admin-store";

type LocaleKey = string;

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

type NavItem = {
  title: string;
  key: LocaleKey;
  url: string;
  icon?: IconComponent;
  isActive?: boolean;
  permission?: string | null;
  children?: NavItem[];
};

type Team = {
  name: string;
  logo: IconComponent | string;
  plan: string;
};

type User = {
  name: string;
  email: string;
  avatar: string;
};

type Data = {
  user: User;
  teams: Team[];
  navMain: NavItem[];
};

type MenuNode = {
  id: string;
  name: string;
  key: string;
  path?: string | null;
  icon?: string | null;
  permission?: string | null;
  type: "directory" | "menu" | "button";
  visible: boolean;
  children?: MenuNode[];
};

// This is sample data / fallback when menu接口不可用.
const data: Data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.png",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: "GalleryVerticalEnd",
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: "AudioWaveform",
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: "Command",
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "首页",
      key: "Common.home",
      url: "/",
      icon: BookOpen,
      isActive: true,
    },
    {
      title: "系统管理",
      key: "Admin.system",
      url: "#",
      icon: SquareTerminal,
      isActive: true,
      children: [
        {
          title: "用户管理",
          key: "Admin.user",
          url: "/system/user",
        },
        {
          title: "角色管理",
          key: "Admin.role",
          url: "/system/role",
        },
        {
          title: "菜单管理",
          key: "Admin.menu",
          url: "/system/menu",
        },
        {
          title: "部门管理",
          key: "Admin.dept",
          url: "/system/dept",
        },
        {
          title: "岗位管理",
          key: "Admin.post",
          url: "/system/post",
        },
        {
          title: "字典管理",
          key: "Admin.dict",
          url: "/system/dict",
        },
        {
          title: "参数设置",
          key: "Admin.config",
          url: "/system/config",
        },
        {
          title: "通知公告",
          key: "Admin.notice",
          url: "/system/notice",
        },
      ],
    },
    {
      title: "系统监控",
      key: "Admin.monitor",
      url: "#",
      icon: SquareTerminal,
      isActive: true,
      children: [
        {
          title: "日志管理",
          key: "Admin.log",
          url: "#",
          isActive: true,
          children: [
            {
              title: "操作日志",
              key: "Admin.operlog",
              url: "/monitor/operlog",
            },
            {
              title: "登录日志",
              key: "Admin.loginlog",
              url: "/monitor/loginlog",
            },
          ],
        },
      ],
    },
  ],
};
type Props = ComponentProps<typeof Sidebar>;

export function AppSidebar(props: Props) {
  const t = useTranslations() as {
    (key: string, values?: Record<string, unknown>): string;
  };
  const user = useAdminStore(state => state.user);
  const setUser = useAdminStore(state => state.setUser);
  const displayUser = user ?? data.user;
  const [navItems, setNavItems] = useState<NavItem[]>(data.navMain);

  useEffect(() => {
    let ignore = false;
    if (user) return;
    const load = async () => {
      try {
        const res = await fetch("/api/admin/auth/me", {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = await res.json();
        if (!ignore && json?.user) {
          setUser({
            id: json.user.id,
            email: json.user.email,
            name: json.user.name,
            roleId: json.user.roleId,
            roleKey: json.user.roleKey,
            roleName: json.user.roleName,
            roleIsSystem: json.user.roleIsSystem,
            status: json.user.status,
          });
        }
      } catch {
        // noop
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [setUser, user]);

  useEffect(() => {
    let ignore = false;
    const resolveIcon = (icon?: string | null) => {
      if (!icon) return undefined;
      const IconComp = (Icons as Record<string, IconComponent>)[icon];
      return IconComp ?? SquareTerminal;
    };
    const toNavItems = (menus: MenuNode[]): NavItem[] =>
      menus
        .filter(item => item.type !== "button")
        .map(item => ({
          title: item.name,
          key: item.key,
          url: item.path || "#",
          icon: resolveIcon(item.icon),
          permission: item.permission,
          isActive: item.type === "directory",
          children: item.children ? toNavItems(item.children) : undefined,
        }));
    const loadMenus = async () => {
      try {
        const res = await fetch("/api/admin/menus/sidebar", {
          credentials: "include",
        });
        if (!res.ok) return;
        const json = await res.json();
        if (ignore) return;
        const menus = Array.isArray(json?.data) ? json.data : [];
        const nav = toNavItems(menus);
        if (nav.length > 0) {
          setNavItems(nav);
        }
      } catch {
        // noop
      }
    };
    loadMenus();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
        <SidebarGroup className="py-0 group-data-[collapsible=icon]:hidden">
          <SidebarGroupContent>
            <form className="relative">
              <Label htmlFor="search" className="sr-only">
                {t("Common.search")}
              </Label>
              <SidebarInput
                id="search"
                placeholder={t("HomePage.search_the_docs")}
                className="pl-8"
              />
              <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" />
            </form>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("Common.platform")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map(item => (
                <NavNode key={item.key} item={item} depth={0} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={displayUser} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function NavNode({ item, depth }: { item: NavItem; depth: number }) {
  const t = useTranslations() as {
    (key: string, values?: Record<string, unknown>): string;
  };
  const label =
    item.key.includes(".") || item.key.includes(":")
      ? t(item.key, { defaultMessage: item.title })
      : (item.title ?? t(item.key, { defaultMessage: item.key }));

  if (item.children && item.children.length > 0) {
    const ContentComponent = depth === 0 ? SidebarMenuItem : SidebarMenuSubItem;
    const ButtonComponent =
      depth === 0 ? SidebarMenuButton : SidebarMenuSubButton;

    return (
      <Collapsible
        asChild
        defaultOpen={item.isActive}
        className="group/collapsible">
        <ContentComponent>
          <CollapsibleTrigger asChild>
            <ButtonComponent tooltip={depth === 0 ? item.title : undefined}>
              {item.icon && <item.icon />}
              <span>{label}</span>
              <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
            </ButtonComponent>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.children.map(child => (
                <NavNode key={child.key} item={child} depth={depth + 1} />
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </ContentComponent>
      </Collapsible>
    );
  }

  const ContentComponent = depth === 0 ? SidebarMenuItem : SidebarMenuSubItem;
  const ButtonComponent =
    depth === 0 ? SidebarMenuButton : SidebarMenuSubButton;

  return (
    <ContentComponent>
      <ButtonComponent asChild tooltip={depth === 0 ? item.title : undefined}>
        <Link href={item.url}>
          {item.icon && <item.icon />}
          <span>{label}</span>
        </Link>
      </ButtonComponent>
    </ContentComponent>
  );
}
