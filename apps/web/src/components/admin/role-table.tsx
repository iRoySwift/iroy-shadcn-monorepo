"use client";

import { useMemo } from "react";
import { ManagementTableClient } from "./management-table-client";
import { ManagementField, ToolbarActions } from "./management-table";
import { DataTableColumn, DataTableRow } from "./data-table";
import { SearchField } from "./search-box";
import { AdminRoleDTO } from "@/server/auth/roles";

type Props = {
  initialRoles: AdminRoleDTO[];
  columns: DataTableColumn[];
  searchFields: SearchField[];
  toolbarActions: ToolbarActions;
  rowActionLabels: {
    edit: string;
    delete: string;
    actionColumnLabel: string;
  };
  formFields: ManagementField[];
  entityName: string;
  bulkUpdateField: ManagementField;
  columnMinWidth?: number;
};

const statusLabel = (status: string) => (status === "active" ? "正常" : "停用");

const formatTimestamp = (iso?: string) =>
  iso ? iso.replace("T", " ").replace("Z", "") : "";

const toRow = (role: AdminRoleDTO): DataTableRow => ({
  key: role.id,
  id: role.id,
  name: role.name,
  roleKey: role.key,
  scope: role.scope ?? "",
  order: role.order?.toString() ?? "",
  status: role.status,
  isSystem: role.isSystem,
  createdAt: formatTimestamp(role.createdAt),
});

export function RoleTable({
  initialRoles,
  columns,
  searchFields,
  toolbarActions,
  rowActionLabels,
  formFields,
  entityName,
  bulkUpdateField,
  columnMinWidth,
}: Props) {
  const rows = useMemo(() => initialRoles.map(toRow), [initialRoles]);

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

  const createRole = async (values: Record<string, string>) => {
    if (!values.name) throw new Error("角色名称必填");
    if (!values.roleKey) throw new Error("角色标识必填");
    const parsedOrder = Number(values.order);
    const payload = {
      name: values.name,
      key: values.roleKey,
      scope: values.scope,
      order: Number.isFinite(parsedOrder) ? parsedOrder : 1,
      status: values.status ?? "active",
      isSystem: values.isSystem === "true",
    };
    const data = await request("/api/admin/roles", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return toRow(data.role as AdminRoleDTO);
  };

  const updateRole = async (key: string, values: Record<string, string>) => {
    const parsedOrder = Number(values.order);
    const payload: Record<string, unknown> = {
      name: values.name,
      key: values.roleKey,
      scope: values.scope,
      status: values.status,
    };
    if (values.order !== undefined) {
      payload.order = Number.isFinite(parsedOrder) ? parsedOrder : 1;
    }
    if (values.isSystem !== undefined) {
      payload.isSystem = values.isSystem === "true";
    }
    const data = await request(`/api/admin/roles/${key}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return toRow(data.role as AdminRoleDTO);
  };

  const deleteRoles = async (keys: Set<string>) => {
    for (const key of keys) {
      await request(`/api/admin/roles/${key}`, { method: "DELETE" });
    }
  };

  const bulkUpdateStatus = async (keys: Set<string>, value: string) => {
    for (const key of keys) {
      await request(`/api/admin/roles/${key}`, {
        method: "PUT",
        body: JSON.stringify({ status: value }),
      });
    }
  };

  return (
    <ManagementTableClient
      columns={columns.map(column =>
        column.accessorKey === "status"
          ? { ...column, cell: row => statusLabel(String(row.status)) }
          : column
      )}
      initialRows={rows}
      searchFields={searchFields}
      toolbarActions={toolbarActions}
      rowActionLabels={rowActionLabels}
      formFields={formFields}
      entityName={entityName}
      bulkUpdateField={bulkUpdateField}
      columnMinWidth={columnMinWidth}
      onCreateRow={createRole}
      onUpdateRow={updateRole}
      onDeleteRows={deleteRoles}
      onBulkUpdateRows={bulkUpdateStatus}
      renderActionCell={(row, helpers) => {
        const disabled = Boolean(row.isSystem);
        return (
          <div className="flex gap-2">
            <button
              className="text-primary disabled:text-muted-foreground text-sm"
              onClick={() => helpers.onEdit(row)}>
              {rowActionLabels.edit}
            </button>
            <span className="text-muted-foreground">|</span>
            <button
              className="text-destructive disabled:text-muted-foreground text-sm"
              disabled={disabled}
              onClick={() => helpers.onDelete(row)}>
              {rowActionLabels.delete}
            </button>
          </div>
        );
      }}
    />
  );
}
