"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ManagementTableClient } from "./management-table-client";
import { DataTableColumn, DataTableRow } from "./data-table";
import { SearchField } from "./search-box";
import { ManagementField } from "./management-table";
import { AdminDictTypeDTO } from "@/server/auth/dictionaries";

type Props = {
  initialTypes: AdminDictTypeDTO[];
};

const toRow = (item: AdminDictTypeDTO): DataTableRow => ({
  key: item.type,
  type: item.type,
  label: item.label ?? "",
  status: item.status,
  statusLabel: item.status === "disabled" ? "停用" : "正常",
  count: item.count,
  createdAt: item.createdAt.replace("T", " ").replace("Z", ""),
});

export function AdminDictTypeTable({ initialTypes }: Props) {
  const [types, setTypes] = useState<AdminDictTypeDTO[]>(initialTypes);
  const rows = useMemo(() => types.map(toRow), [types]);

  const columns: DataTableColumn[] = [
    { accessorKey: "type", header: "字典类型", width: 220 },
    { accessorKey: "label", header: "字典名称", width: 200 },
    {
      accessorKey: "status",
      header: "状态",
      width: 120,
      cell: row => row.statusLabel ?? "",
    },
    { accessorKey: "count", header: "数据量", width: 120 },
    { accessorKey: "createdAt", header: "创建时间", width: 200 },
    { accessorKey: "actions", header: "操作", width: 240 },
  ];

  const searchFields: SearchField[] = [
    { key: "type", label: "类型", placeholder: "输入类型" },
    {
      key: "status",
      label: "状态",
      type: "select",
      options: [
        { label: "正常", value: "active" },
        { label: "停用", value: "disabled" },
      ],
    },
  ];

  const formFields: ManagementField[] = [
    {
      key: "type",
      label: "类型标识",
      placeholder: "如: sys_menu_visible",
      required: true,
    },
    { key: "code", label: "编码", placeholder: "如: true", required: true },
    { key: "label", label: "名称", placeholder: "如: 是", required: true },
    {
      key: "status",
      label: "状态",
      type: "select",
      options: [
        { label: "正常", value: "active" },
        { label: "停用", value: "disabled" },
      ],
      defaultValue: "active",
    },
    { key: "order", label: "排序", placeholder: "1", defaultValue: "1" },
  ];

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

  const refresh = async () => {
    const data = await request("/api/admin/dicts");
    const next = (data?.data ?? []) as AdminDictTypeDTO[];
    setTypes(next);
    return next;
  };

  const createType = async (values: Record<string, string>) => {
    const payload = {
      type: values.type?.trim(),
      code: values.code?.trim(),
      label: values.label?.trim(),
      status: (values.status as AdminDictTypeDTO["status"]) ?? "active",
      order: Number.isFinite(Number(values.order)) ? Number(values.order) : 1,
    };
    if (!payload.type || !payload.code || !payload.label) {
      throw new Error("类型、编码、名称均为必填");
    }
    await request("/api/admin/dicts/types", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    await refresh();
    return toRow({
      type: payload.type,
      status: payload.status,
      count: 1,
      createdAt: new Date().toISOString(),
    });
  };

  const updateType = async (key: string, values: Record<string, string>) => {
    const newType = values.type?.trim();
    if (!newType) throw new Error("类型必填");
    await request(`/api/admin/dicts/types/${encodeURIComponent(key)}`, {
      method: "PUT",
      body: JSON.stringify({ newType }),
    });
    await refresh();
    return toRow({
      type: newType,
      status: (values.status as AdminDictTypeDTO["status"]) ?? "active",
      count: types.find(t => t.type === key)?.count ?? 0,
      createdAt:
        types.find(t => t.type === key)?.createdAt ?? new Date().toISOString(),
    });
  };

  const deleteTypes = async (keys: Set<string>) => {
    for (const key of keys) {
      await request(`/api/admin/dicts/types/${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
    }
    await refresh();
  };

  return (
    <ManagementTableClient
      columns={columns}
      initialRows={rows}
      searchFields={searchFields}
      toolbarActions={{
        create: "新增类型",
        bulkDelete: "批量删除",
        export: "导出",
      }}
      rowActionLabels={{
        edit: "编辑",
        delete: "删除",
        actionColumnLabel: "操作",
      }}
      formFields={formFields}
      entityName="字典类型"
      columnMinWidth={120}
      onCreateRow={createType}
      onUpdateRow={updateType}
      onDeleteRows={deleteTypes}
      renderActionCell={(row, helpers) => (
        <div className="flex gap-3">
          <Link
            className="text-primary text-sm hover:underline"
            href={`/system/dict/${encodeURIComponent(String(row.type))}`}>
            管理数据
          </Link>
          <button
            className="text-primary text-sm"
            onClick={() => helpers.onEdit(row)}>
            编辑
          </button>
          <button
            className="text-destructive text-sm"
            onClick={() => helpers.onDelete(row)}>
            删除
          </button>
        </div>
      )}
    />
  );
}
