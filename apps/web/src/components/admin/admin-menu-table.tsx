"use client";

import { useMemo, useState } from "react";
import { ManagementTableClient } from "./management-table-client";
import { DataTableColumn, DataTableRow } from "./data-table";
import { SearchField } from "./search-box";
import { ManagementField, ToolbarActions } from "./management-table";
import type { AdminMenuDTO, AdminMenuType } from "@/server/auth/menus";

type RowActionLabels = {
  edit: string;
  delete: string;
  actionColumnLabel: string;
};

type ColumnLabels = {
  name: string;
  order: string;
  path: string;
  type: string;
  visible: string;
  perm: string;
  icon: string;
  parent: string;
};

type Props = {
  initialMenus: AdminMenuDTO[];
  columnLabels: ColumnLabels;
  visibleOptions: { label: string; value: string }[];
  searchFields: SearchField[];
  searchActions?: {
    query?: string;
    reset?: string;
  };
  toolbarActions: ToolbarActions;
  rowActionLabels: RowActionLabels;
  entityName: string;
};

const typeLabels: Record<AdminMenuType, string> = {
  directory: "目录",
  menu: "菜单",
  button: "按钮",
};

const toRow = (menu: AdminMenuDTO): DataTableRow => ({
  key: menu.id,
  id: menu.id,
  name: menu.name,
  order: menu.order,
  path: menu.path ?? "",
  type: menu.type,
  typeLabel: typeLabels[menu.type],
  visible: menu.dictId,
  visibleLabel: menu.visibleLabel ?? (menu.visible ? "是" : "否"),
  status: menu.visible ? "是" : "否",
  perm: menu.permission ?? "",
  permission: menu.permission ?? "",
  icon: menu.icon ?? "",
  parentId: menu.parentId ?? "root",
  children: menu.children?.map(toRow),
});

const buildParentOptions = (
  menus: AdminMenuDTO[],
  labels: ColumnLabels
): { label: string; value: string }[] => {
  const options: { label: string; value: string }[] = [
    { label: `（${labels.parent}）`, value: "root" },
  ];
  const walk = (items: AdminMenuDTO[], prefix = "") => {
    items.forEach(item => {
      options.push({
        label: `${prefix}${item.name} (${typeLabels[item.type]})`,
        value: item.id,
      });
      if (item.children?.length) {
        walk(item.children, `${prefix}└ `);
      }
    });
  };
  walk(menus);
  return options;
};

const normalizeMenus = (menus: AdminMenuDTO[]): AdminMenuDTO[] => {
  // Works for both flat and already-tree data; ensures children array exists for nesting.
  const map = new Map<string, AdminMenuDTO & { children: AdminMenuDTO[] }>();
  const all: (AdminMenuDTO & { children: AdminMenuDTO[] })[] = [];
  const collect = (items: AdminMenuDTO[]) => {
    items.forEach(item => {
      const existing = map.get(item.id);
      const withChildren = existing ?? { ...item, children: [] };
      // keep latest scalar fields
      Object.assign(withChildren, { ...item, children: withChildren.children });
      map.set(item.id, withChildren);
      all.push(withChildren);
      if (item.children?.length) collect(item.children);
    });
  };
  collect(menus);

  const roots: AdminMenuDTO[] = [];
  map.forEach(item => {
    if (item.parentId && map.has(item.parentId)) {
      map.get(item.parentId)?.children?.push(item);
    } else {
      roots.push(item);
    }
  });
  return roots;
};

export function AdminMenuTable({
  initialMenus,
  columnLabels,
  visibleOptions,
  searchFields,
  searchActions,
  toolbarActions,
  rowActionLabels,
  entityName,
}: Props) {
  const [menus, setMenus] = useState<AdminMenuDTO[]>(
    normalizeMenus(initialMenus)
  );
  const [tableKey, setTableKey] = useState(0);

  const request = async (
    url: string,
    init?: RequestInit & { method?: "POST" | "PUT" | "DELETE" }
  ) => {
    const res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      credentials: "include",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message =
        data?.message ||
        (res.status === 401
          ? "未登录或登录已过期"
          : res.status === 403
            ? "无权限执行该操作"
            : "请求失败");
      throw new Error(message);
    }
    return data;
  };

  const fetchMenus = async () => {
    const data = await request(`/api/admin/menus?all=true`);
    const next = normalizeMenus((data?.data ?? []) as AdminMenuDTO[]);
    setMenus(next);
    setTableKey(key => key + 1);
    return next;
  };

  const rows = useMemo(() => menus.map(toRow), [menus]);

  const columns: DataTableColumn[] = [
    { accessorKey: "name", header: columnLabels.name, width: 220 },
    { accessorKey: "order", header: columnLabels.order, width: 120 },
    { accessorKey: "path", header: columnLabels.path, width: 240 },
    {
      accessorKey: "type",
      header: columnLabels.type,
      width: 140,
      cell: row => typeLabels[row.type as AdminMenuType],
    },
    {
      accessorKey: "visible",
      header: columnLabels.visible,
      width: 120,
      cell: row => row.visibleLabel ?? row.visible ?? "--",
    },
    { accessorKey: "perm", header: columnLabels.perm, width: 220 },
    { accessorKey: "icon", header: columnLabels.icon, width: 180 },
    { accessorKey: "actions", header: rowActionLabels.actionColumnLabel },
  ];

  const formFields: ManagementField[] = useMemo(() => {
    const parentOptions = buildParentOptions(menus, columnLabels);
    return [
      {
        key: "name",
        label: columnLabels.name,
        placeholder: columnLabels.name,
        required: true,
      },
      {
        key: "path",
        label: columnLabels.path,
        placeholder: "/system/menu",
      },
      {
        key: "icon",
        label: columnLabels.icon,
        placeholder: "BookOpen",
      },
      {
        key: "permission",
        label: columnLabels.perm,
        placeholder: "system:menu:list",
      },
      {
        key: "parentId",
        label: columnLabels.parent,
        type: "select",
        options: parentOptions,
        defaultValue: "root",
      },
      {
        key: "type",
        label: columnLabels.type,
        type: "select",
        options: [
          { label: typeLabels.directory, value: "directory" },
          { label: typeLabels.menu, value: "menu" },
          { label: typeLabels.button, value: "button" },
        ],
        defaultValue: "menu",
        required: true,
      },
      {
        key: "order",
        label: columnLabels.order,
        placeholder: "1",
        defaultValue: "1",
      },
      {
        key: "visible",
        label: columnLabels.visible,
        type: "select",
        options: visibleOptions,
        defaultValue: visibleOptions[0]?.value,
      },
    ];
  }, [columnLabels, menus, visibleOptions]);

  const createMenu = async (values: Record<string, string>) => {
    const type = (values.type as AdminMenuType | undefined) ?? "menu";
    const payload = {
      name: values.name?.trim(),
      path: values.path?.trim() || undefined,
      icon: values.icon?.trim() || undefined,
      permission: values.permission?.trim() || undefined,
      parentId: values.parentId === "root" ? null : values.parentId || null,
      type,
      order: Number.isFinite(Number(values.order)) ? Number(values.order) : 1,
      dictId: values.visible || undefined,
    };
    if (!payload.name) {
      throw new Error("名称必填");
    }
    if (type === "button" && !payload.permission) {
      throw new Error("按钮类型必须设置权限标识");
    }
    const data = await request("/api/admin/menus", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    try {
      await fetchMenus();
    } catch (error) {
      console.error("refresh menus after create failed", error);
      const menu = data.menu as AdminMenuDTO;
      setMenus(prev => normalizeMenus([...(prev ?? []), menu]));
    }
    return toRow(data.menu as AdminMenuDTO);
  };

  const updateMenu = async (key: string, values: Record<string, string>) => {
    const type = (values.type as AdminMenuType | undefined) ?? undefined;
    const payload: Record<string, unknown> = {
      name: values.name?.trim(),
      path: values.path?.trim() || null,
      icon: values.icon?.trim() || null,
      permission: values.permission?.trim() || null,
      parentId:
        values.parentId === "root"
          ? null
          : values.parentId?.trim()?.toString()?.length
            ? values.parentId
            : null,
      type,
      order: Number.isFinite(Number(values.order))
        ? Number(values.order)
        : undefined,
    };
    if (values.visible) {
      payload.dictId = values.visible;
    }
    if (!payload.name) {
      throw new Error("名称必填");
    }
    const data = await request(`/api/admin/menus/${key}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    try {
      await fetchMenus();
    } catch (error) {
      console.error("refresh menus after update failed", error);
    }
    return toRow(data.menu as AdminMenuDTO);
  };

  const deleteMenus = async (keys: Set<string>) => {
    for (const key of keys) {
      await request(`/api/admin/menus/${key}`, { method: "DELETE" });
    }
    await fetchMenus();
  };

  return (
    <ManagementTableClient
      key={tableKey}
      columns={columns}
      initialRows={rows}
      searchFields={searchFields}
      searchActions={searchActions}
      toolbarActions={toolbarActions}
      rowActionLabels={rowActionLabels}
      formFields={formFields}
      entityName={entityName}
      columnMinWidth={120}
      tree
      columnWidths={{ actions: 200 }}
      showPagination={false}
      onCreateRow={createMenu}
      onUpdateRow={updateMenu}
      onDeleteRows={deleteMenus}
    />
  );
}
