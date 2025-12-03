"use client";

import { useMemo } from "react";

import { ManagementTableClient } from "./management-table-client";
import { DataTableColumn, DataTableRow } from "./data-table";
import { SearchField } from "./search-box";
import { ManagementField, ToolbarActions } from "./management-table";
import { AdminConfigDTO } from "@/server/auth/configs";

type ActionLabels = {
  edit: string;
  delete: string;
  resetPwd?: string;
  actionColumnLabel: string;
};

type Props = {
  initialConfigs: AdminConfigDTO[];
  columns: DataTableColumn[];
  searchFields: SearchField[];
  searchActions: {
    query?: string;
    reset?: string;
  };
  toolbarActions: ToolbarActions;
  rowActionLabels: ActionLabels;
  formFields: ManagementField[];
  entityName: string;
  bulkUpdateField: ManagementField;
  columnMinWidth?: number;
};

const formatTimestamp = (iso?: string) =>
  iso ? iso.replace("T", " ").replace("Z", "") : "";

const toRow = (config: AdminConfigDTO): DataTableRow => ({
  key: config.id,
  id: config.id,
  name: config.name,
  keyName: config.keyName,
  keyValue: config.keyValue,
  system: config.isSystem ? "是" : "否",
  isSystem: config.isSystem,
  remark: config.remark ?? "",
  createdAt: formatTimestamp(config.createdAt),
});

export function AdminConfigTable({
  initialConfigs,
  columns,
  searchFields,
  searchActions,
  toolbarActions,
  rowActionLabels,
  formFields,
  entityName,
  bulkUpdateField,
  columnMinWidth,
}: Props) {
  const rows = useMemo(() => initialConfigs.map(toRow), [initialConfigs]);

  const request = async (
    url: string,
    init?: RequestInit & { method: "POST" | "PUT" | "DELETE" }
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

  const normalizeSystem = (value?: string) =>
    value === "是" || value === "true" || value === "1";

  const createConfig = async (values: Record<string, string>) => {
    if (!values.name?.trim()) throw new Error("参数名称必填");
    if (!values.keyName?.trim()) throw new Error("参数键名必填");
    if (values.keyValue === undefined || values.keyValue === null) {
      throw new Error("参数键值必填");
    }
    const payload = {
      name: values.name.trim(),
      keyName: values.keyName.trim(),
      keyValue: values.keyValue,
      remark: values.remark,
      isSystem: normalizeSystem(values.system),
    };
    const data = await request("/api/admin/configs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return toRow(data.data as AdminConfigDTO);
  };

  const updateConfig = async (key: string, values: Record<string, string>) => {
    const payload: Record<string, unknown> = {};
    if (values.name !== undefined) payload.name = values.name;
    if (values.keyName !== undefined) payload.keyName = values.keyName;
    if (values.keyValue !== undefined) payload.keyValue = values.keyValue;
    if (values.remark !== undefined) payload.remark = values.remark;
    if (values.system !== undefined)
      payload.isSystem = normalizeSystem(values.system);

    const data = await request(`/api/admin/configs/${key}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return toRow(data.data as AdminConfigDTO);
  };

  const deleteConfigs = async (keys: Set<string>) => {
    for (const key of keys) {
      await request(`/api/admin/configs/${key}`, { method: "DELETE" });
    }
  };

  const bulkUpdateValue = async (keys: Set<string>, value: string) => {
    for (const key of keys) {
      await request(`/api/admin/configs/${key}`, {
        method: "PUT",
        body: JSON.stringify({ keyValue: value }),
      });
    }
  };

  return (
    <ManagementTableClient
      columns={columns}
      initialRows={rows}
      searchFields={searchFields}
      searchActions={searchActions}
      toolbarActions={toolbarActions}
      rowActionLabels={rowActionLabels}
      formFields={formFields}
      entityName={entityName}
      bulkUpdateField={bulkUpdateField}
      columnMinWidth={columnMinWidth}
      onCreateRow={createConfig}
      onUpdateRow={updateConfig}
      onDeleteRows={deleteConfigs}
      onBulkUpdateRows={bulkUpdateValue}
    />
  );
}
