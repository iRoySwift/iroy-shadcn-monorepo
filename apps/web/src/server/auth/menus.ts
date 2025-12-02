import { asc, eq, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "../db/client";
import { adminDict, adminMenus } from "../db/schema";
import { ensureDefaultDictionaries, listDictionary } from "./dictionaries";

export type AdminMenuType = (typeof adminMenus.$inferSelect)["type"];

export type AdminMenuDTO = {
  id: string;
  parentId?: string | null;
  name: string;
  key: string;
  path?: string | null;
  icon?: string | null;
  permission?: string | null;
  type: AdminMenuType;
  order: number;
  visible: boolean;
  dictId: string;
  visibleLabel?: string | null;
  visibleCode?: string | null;
  createdAt: string;
  updatedAt: string;
  children?: AdminMenuDTO[];
};

const serializeMenu = (
  menu?: typeof adminMenus.$inferSelect | null,
  dict?: typeof adminDict.$inferSelect | null
): AdminMenuDTO | null =>
  menu
    ? {
        id: menu.id,
        parentId: menu.parentId,
        name: menu.name,
        key: menu.key,
        path: menu.path,
        icon: menu.icon,
        permission: menu.permission,
        type: menu.type,
        order: menu.order ?? 1,
        visible: (dict?.code ?? "true") === "true",
        dictId: menu.dictId,
        visibleLabel: dict?.label,
        visibleCode: dict?.code,
        createdAt: menu.createdAt.toISOString(),
        updatedAt: menu.updatedAt.toISOString(),
      }
    : null;

const buildTree = (list: AdminMenuDTO[]): AdminMenuDTO[] => {
  const map = new Map<string, AdminMenuDTO & { children: AdminMenuDTO[] }>();
  list.forEach(item =>
    map.set(item.id, {
      ...item,
      children: [],
    })
  );
  const roots: (AdminMenuDTO & { children: AdminMenuDTO[] })[] = [];
  map.forEach(item => {
    if (item.parentId && map.has(item.parentId)) {
      map.get(item.parentId)?.children?.push(item);
    } else {
      roots.push(item);
    }
  });
  const sortTree = (nodes: (AdminMenuDTO & { children: AdminMenuDTO[] })[]) => {
    nodes.sort(
      (a, b) =>
        (a.order ?? 0) - (b.order ?? 0) ||
        a.createdAt.localeCompare(b.createdAt)
    );
    nodes.forEach(node => sortTree(node.children ?? []));
  };
  sortTree(roots);
  return roots;
};

type SeedMenu = {
  name: string;
  key: string;
  path?: string;
  icon?: string;
  permission?: string;
  type?: AdminMenuType;
  visible?: boolean;
  children?: SeedMenu[];
};

export async function ensureDefaultMenus() {
  await ensureDefaultDictionaries();
  let countRow: { count?: number } | undefined;
  try {
    [countRow] = await db
      .select({ count: sql<number>`count(${adminMenus.id})` })
      .from(adminMenus);
  } catch (error) {
    console.error(
      "admin_menus table missing. Run `pnpm --filter @iroy/web db:push`.",
      error
    );
    throw new Error(
      "admin_menus 表不存在，请运行数据库迁移：pnpm --filter @iroy/web db:push"
    );
  }
  const existingCount = Number(countRow?.count ?? 0);
  if (existingCount > 0) return;

  const dicts = await listDictionary("sys_menu_visible");
  const dictTrue = dicts.find(d => d.code === "true");
  const dictFalse = dicts.find(d => d.code === "false");
  if (!dictTrue || !dictFalse) {
    throw new Error("缺少 sys_menu_visible 字典项，请检查 admin_dict 数据");
  }

  const seeds: SeedMenu[] = [
    {
      name: "首页",
      key: "dashboard",
      path: "/",
      icon: "BookOpen",
      permission: "dashboard:view",
      type: "menu",
      visible: true,
    },
    {
      name: "系统管理",
      key: "system",
      path: "/system",
      icon: "SquareTerminal",
      type: "directory",
      permission: "system:root",
      visible: true,
      children: [
        {
          name: "用户管理",
          key: "system-user",
          path: "/system/user",
          permission: "system:user:list",
          type: "menu",
          visible: true,
        },
        {
          name: "角色管理",
          key: "system-role",
          path: "/system/role",
          permission: "system:role:list",
          type: "menu",
          visible: true,
        },
        {
          name: "菜单管理",
          key: "system-menu",
          path: "/system/menu",
          permission: "system:menu:list",
          type: "menu",
          visible: true,
        },
        {
          name: "部门管理",
          key: "system-dept",
          path: "/system/dept",
          permission: "system:dept:list",
          type: "menu",
          visible: true,
        },
        {
          name: "岗位管理",
          key: "system-post",
          path: "/system/post",
          permission: "system:post:list",
          type: "menu",
          visible: true,
        },
        {
          name: "字典管理",
          key: "system-dict",
          path: "/system/dict",
          permission: "system:dict:list",
          type: "menu",
          visible: true,
        },
        {
          name: "参数设置",
          key: "system-config",
          path: "/system/config",
          permission: "system:config:list",
          type: "menu",
          visible: true,
        },
        {
          name: "通知公告",
          key: "system-notice",
          path: "/system/notice",
          permission: "system:notice:list",
          type: "menu",
          visible: true,
          children: [
            {
              name: "新增公告",
              key: "system-notice-create",
              permission: "system:notice:create",
              type: "button",
              visible: false,
            },
          ],
        },
      ],
    },
    {
      name: "系统监控",
      key: "monitor",
      path: "/monitor",
      icon: "SquareTerminal",
      permission: "monitor:root",
      type: "directory",
      visible: true,
      children: [
        {
          name: "日志管理",
          key: "monitor-log",
          path: "/monitor/log",
          type: "directory",
          permission: "monitor:log:list",
          visible: true,
          children: [
            {
              name: "操作日志",
              key: "monitor-operlog",
              path: "/monitor/operlog",
              permission: "monitor:operlog:list",
              type: "menu",
              visible: true,
            },
            {
              name: "登录日志",
              key: "monitor-loginlog",
              path: "/monitor/loginlog",
              permission: "monitor:loginlog:list",
              type: "menu",
              visible: true,
            },
          ],
        },
      ],
    },
  ];

  const insertTree = async (items: SeedMenu[], parentId?: string | null) => {
    for (const [index, item] of items.entries()) {
      const [row] = await db
        .insert(adminMenus)
        .values({
          parentId: parentId ?? null,
          name: item.name,
          key: item.key,
          path: item.path,
          icon: item.icon,
          permission: item.permission,
          type: item.type ?? "menu",
          order: index + 1,
          dictId:
            (item.visible ?? item.type !== "button")
              ? dictTrue.id
              : dictFalse.id,
        })
        .returning();

      if (item.children?.length && row) {
        await insertTree(item.children, row.id);
      }
    }
  };

  await insertTree(seeds, null);
}

export async function listMenus(options?: {
  tree?: boolean;
  includeButtons?: boolean;
  onlyVisible?: boolean;
  pagination?: { page: number; pageSize: number };
}) {
  await ensureDefaultMenus();
  const includeButtons = options?.includeButtons ?? true;
  const onlyVisible = options?.onlyVisible ?? false;
  const rows = await db
    .select({ menu: adminMenus, dict: adminDict })
    .from(adminMenus)
    .leftJoin(adminDict, eq(adminMenus.dictId, adminDict.id))
    .orderBy(asc(adminMenus.order), asc(adminMenus.createdAt));

  const serialized = rows
    .map(row => serializeMenu(row.menu, row.dict))
    .filter(Boolean) as AdminMenuDTO[];

  const filtered = serialized.filter(
    menu => includeButtons || menu.type !== "button"
  );

  if (options?.tree === false) {
    const list = onlyVisible ? filtered.filter(menu => menu.visible) : filtered;
    if (options.pagination) {
      const { page, pageSize } = options.pagination;
      const start = Math.max(0, (page - 1) * pageSize);
      return list.slice(start, start + pageSize);
    }
    return list;
  }
  const tree = buildTree(filtered);
  if (!onlyVisible) return tree;
  const pruneInvisible = (items: AdminMenuDTO[]): AdminMenuDTO[] =>
    items
      .filter(item => item.visible)
      .map(item => ({
        ...item,
        children: item.children ? pruneInvisible(item.children) : undefined,
      }));
  return pruneInvisible(tree);
}

export async function listMenusPaged(options?: {
  includeButtons?: boolean;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, options?.page ?? 1);
  const pageSize = Math.max(1, options?.pageSize ?? 10);
  await ensureDefaultMenus();
  const includeButtons = options?.includeButtons ?? true;
  const condition = includeButtons
    ? undefined
    : sql`${adminMenus.type} != 'button'`;

  const countQuery = db
    .select({ count: sql<number>`count(${adminMenus.id})` })
    .from(adminMenus);
  const [{ count }] = condition
    ? await countQuery.where(condition)
    : await countQuery;

  const rowsQuery = db
    .select({ menu: adminMenus, dict: adminDict })
    .from(adminMenus)
    .leftJoin(adminDict, eq(adminMenus.dictId, adminDict.id))
    .orderBy(asc(adminMenus.order), asc(adminMenus.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  const rows = condition ? await rowsQuery.where(condition) : await rowsQuery;

  const serialized = rows
    .map(row => serializeMenu(row.menu, row.dict))
    .filter(Boolean) as AdminMenuDTO[];

  return { items: serialized, total: Number(count ?? 0) };
}

export async function getMenuById(id?: string | null) {
  if (!id) return null;
  const [row] = await db
    .select({ menu: adminMenus, dict: adminDict })
    .from(adminMenus)
    .leftJoin(adminDict, eq(adminMenus.dictId, adminDict.id))
    .where(eq(adminMenus.id, id))
    .limit(1);
  return serializeMenu(row?.menu, row?.dict);
}

export async function getMenuByKey(key?: string | null) {
  if (!key) return null;
  const [row] = await db
    .select({ menu: adminMenus, dict: adminDict })
    .from(adminMenus)
    .leftJoin(adminDict, eq(adminMenus.dictId, adminDict.id))
    .where(eq(adminMenus.key, key))
    .limit(1);
  return serializeMenu(row?.menu, row?.dict);
}

export async function createMenu(input: {
  name: string;
  key?: string;
  path?: string | null;
  icon?: string | null;
  permission?: string | null;
  type: AdminMenuType;
  parentId?: string | null;
  order?: number;
  dictId?: string | null;
}) {
  const parent = input.parentId ? await getMenuById(input.parentId) : null;
  if (input.parentId && !parent) {
    throw new Error("父级菜单不存在");
  }
  const menuKey = input.key?.trim() || `menu_${randomUUID()}`;
  const duplicate = await getMenuByKey(menuKey);
  if (duplicate) {
    throw new Error("菜单标识已存在");
  }
  if (input.type === "button" && !input.permission) {
    throw new Error("按钮类型必须设置权限标识");
  }
  const dicts = await listDictionary("sys_menu_visible");
  const fallback =
    input.type === "button"
      ? dicts.find(d => d.code === "false")
      : dicts.find(d => d.code === "true");
  const dictId =
    input.dictId?.trim() ||
    fallback?.id ||
    dicts.find(d => d.code === "true")?.id;
  if (!dictId) throw new Error("未找到可用的可见性字典项");

  const [row] = await db
    .insert(adminMenus)
    .values({
      parentId: input.parentId ?? null,
      name: input.name,
      key: menuKey,
      path: input.path,
      icon: input.icon,
      permission: input.permission,
      type: input.type,
      order: Number.isFinite(input.order) ? Number(input.order) : 1,
      dictId,
    })
    .returning();
  return getMenuById(row?.id);
}

export async function updateMenu(
  id: string,
  input: Partial<{
    name: string;
    path: string | null;
    icon: string | null;
    permission: string | null;
    type: AdminMenuType;
    parentId: string | null;
    order: number;
    dictId: string | null;
  }>
) {
  const current = await getMenuById(id);
  if (!current) {
    throw new Error("菜单不存在");
  }

  if (input.parentId) {
    const parent = await getMenuById(input.parentId);
    if (!parent) {
      throw new Error("父级菜单不存在");
    }
  }

  if ((input.type ?? current.type) === "button") {
    const permission = input.permission ?? current.permission;
    if (!permission) {
      throw new Error("按钮类型必须设置权限标识");
    }
  }

  const [row] = await db
    .update(adminMenus)
    .set({
      ...input,
      updatedAt: new Date(),
    })
    .where(eq(adminMenus.id, id))
    .returning();
  return getMenuById(row?.id);
}

export async function deleteMenu(id: string) {
  const [row] = await db
    .delete(adminMenus)
    .where(eq(adminMenus.id, id))
    .returning();
  return serializeMenu(row);
}

export async function listMenusForSidebar() {
  const tree = await listMenus({ includeButtons: false, onlyVisible: true });
  return tree;
}
