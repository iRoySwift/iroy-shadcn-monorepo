"use client";

import { useMemo } from "react";
import { ManagementTableClient } from "./management-table-client";
import { ManagementField } from "./management-table";
import { DataTableColumn, DataTableRow } from "./data-table";
import { SearchField } from "./search-box";
import { AdminDTO } from "@/server/auth/users";
import { useAdminStore } from "@/stores/use-admin-store";

type Props = {
  initialUsers: AdminDTO[];
  currentRole?: "system_admin" | "admin";
};

const roleLabel = (role: string) =>
  role === "system_admin" ? "系统管理员" : "普通管理员";

const statusLabel = (status: string) => (status === "active" ? "正常" : "停用");

const emailRegex =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

const formatTimestamp = (iso?: string) => {
  if (!iso) return "";
  return iso.replace("T", " ").replace("Z", "");
};

const toRow = (user: AdminDTO): DataTableRow => ({
  key: user.id,
  id: user.id,
  name: user.name,
  email: user.email,
  dept: user.dept ?? "",
  mobile: user.mobile ?? "",
  role: user.role,
  roleLabel: roleLabel(user.role),
  status: user.status,
  statusLabel: statusLabel(user.status),
  createdAt: formatTimestamp(user.createdAt),
});

export function AdminUserTable({ initialUsers, currentRole }: Props) {
  const storeRole = useAdminStore(state => state.user?.role);
  const effectiveRole = currentRole ?? storeRole ?? "admin";
  const roleOptions =
    effectiveRole === "system_admin"
      ? [
          { label: "普通管理员", value: "admin" },
          { label: "系统管理员", value: "system_admin" },
        ]
      : [{ label: "普通管理员", value: "admin" }];
  const rows = useMemo(() => initialUsers.map(toRow), [initialUsers]);

  const columns: DataTableColumn[] = [
    { accessorKey: "id", header: "用户ID", width: 140 },
    { accessorKey: "name", header: "姓名", width: 140 },
    { accessorKey: "email", header: "邮箱", width: 200 },
    { accessorKey: "dept", header: "部门", width: 140 },
    { accessorKey: "mobile", header: "手机号", width: 150 },
    { accessorKey: "roleLabel", header: "角色", width: 140 },
    { accessorKey: "statusLabel", header: "状态", width: 120 },
    { accessorKey: "createdAt", header: "创建时间", width: 200 },
    { key: "actions", header: "操作", width: 160 },
  ];

  const searchFields: SearchField[] = [
    { key: "name", label: "姓名", placeholder: "输入姓名" },
    { key: "dept", label: "部门", placeholder: "输入部门" },
    { key: "mobile", label: "手机号", placeholder: "输入手机号" },
    { key: "email", label: "邮箱", placeholder: "输入邮箱" },
  ];

  const formFields: ManagementField[] = [
    { key: "name", label: "姓名", placeholder: "请输入姓名" },
    { key: "email", label: "邮箱", placeholder: "admin@example.com" },
    { key: "dept", label: "部门", placeholder: "技术中心" },
    { key: "mobile", label: "手机号", placeholder: "13800000000" },
    {
      key: "role",
      label: "角色",
      type: "select",
      options: roleOptions,
      defaultValue: "admin",
    },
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
    {
      key: "password",
      label: "密码（留空则不修改）",
      placeholder: "******",
    },
  ];

  const toolbarActions = {
    create: "新建管理员",
    bulkUpdate: "批量修改状态",
    bulkDelete: "批量删除",
    export: "导出",
  };

  const canManageSystemAdmin = effectiveRole === "system_admin";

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

  const createUser = async (values: Record<string, string>) => {
    if (!values.email) {
      throw new Error("邮箱必填");
    }
    if (!emailRegex.test(values.email)) {
      throw new Error("邮箱格式不正确");
    }
    if (!values.password) {
      throw new Error("密码必填");
    }
    if (!values.name) {
      throw new Error("姓名必填");
    }
    const payload = {
      name: values.name,
      email: values.email,
      dept: values.dept,
      mobile: values.mobile,
      role:
        effectiveRole === "system_admin"
          ? ((values.role as AdminDTO["role"]) ?? "admin")
          : "admin",
      status: (values.status as AdminDTO["status"]) ?? "active",
      password: values.password,
    };
    const data = await request("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return toRow(data.user as AdminDTO);
  };

  const updateUser = async (key: string, values: Record<string, string>) => {
    if (values.email && !emailRegex.test(values.email)) {
      throw new Error("邮箱格式不正确");
    }
    if (effectiveRole !== "system_admin" && values.role === "system_admin") {
      throw new Error("普通管理员不能将自己或他人提升为系统管理员");
    }

    const payload = {
      name: values.name,
      dept: values.dept,
      mobile: values.mobile,
      role: values.role as AdminDTO["role"],
      status: values.status as AdminDTO["status"],
      password: values.password || undefined,
    };
    const data = await request(`/api/admin/users/${key}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return toRow(data.user as AdminDTO);
  };

  const deleteUsers = async (keys: Set<string>) => {
    for (const key of keys) {
      await request(`/api/admin/users/${key}`, { method: "DELETE" });
    }
  };

  const bulkUpdateStatus = async (keys: Set<string>, value: string) => {
    for (const key of keys) {
      await request(`/api/admin/users/${key}`, {
        method: "PUT",
        body: JSON.stringify({ status: value }),
      });
    }
  };

  return (
    <ManagementTableClient
      columns={columns}
      initialRows={rows}
      searchFields={searchFields}
      toolbarActions={toolbarActions}
      rowActionLabels={{
        edit: "编辑",
        delete: "删除",
        actionColumnLabel: "操作",
      }}
      formFields={formFields}
      entityName="管理员"
      bulkUpdateField={{
        key: "status",
        label: "状态",
        type: "select",
        options: [
          { label: "正常", value: "active" },
          { label: "停用", value: "disabled" },
        ],
        defaultValue: "active",
      }}
      columnMinWidth={120}
      columnWidths={{ email: 200, actions: 160 }}
      onCreateRow={createUser}
      onUpdateRow={updateUser}
      onDeleteRows={deleteUsers}
      onBulkUpdateRows={bulkUpdateStatus}
      renderActionCell={(row, helpers) => {
        const targetIsSystem = row.role === "system_admin";
        const disabled = !canManageSystemAdmin && targetIsSystem;
        return (
          <div className="flex gap-2">
            <button
              className="text-primary disabled:text-muted-foreground text-sm"
              disabled={disabled}
              onClick={() => helpers.onEdit(row)}>
              编辑
            </button>
            <span className="text-muted-foreground">|</span>
            <button
              className="text-destructive disabled:text-muted-foreground text-sm"
              disabled={disabled}
              onClick={() => helpers.onDelete(row)}>
              删除
            </button>
          </div>
        );
      }}
    />
  );
}
