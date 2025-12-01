"use client";

import { useMemo } from "react";
import { ManagementTableClient } from "./management-table-client";
import { ManagementField } from "./management-table";
import { DataTableColumn, DataTableRow } from "./data-table";
import { SearchField } from "./search-box";
import { AdminDTO } from "@/server/auth/users";
import { AdminRoleDTO } from "@/server/auth/roles";
import { useAdminStore } from "@/stores/use-admin-store";

type Props = {
  initialUsers: AdminDTO[];
  roles: AdminRoleDTO[];
  currentRoleIsSystem?: boolean;
};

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
  roleId: user.roleId,
  roleKey: user.roleKey,
  roleName: user.roleName,
  roleIsSystem: user.roleIsSystem,
  status: user.status,
  statusLabel: statusLabel(user.status),
  createdAt: formatTimestamp(user.createdAt),
});

export function AdminUserTable({
  initialUsers,
  roles,
  currentRoleIsSystem,
}: Props) {
  const storeRoleIsSystem = useAdminStore(state => state.user?.roleIsSystem);
  const isSystemAdmin = currentRoleIsSystem ?? storeRoleIsSystem ?? false;
  const roleOptions = roles
    .filter(role => role.status === "active")
    .filter(role => (isSystemAdmin ? true : !role.isSystem))
    .map(role => ({
      label: role.name,
      value: role.id,
      isSystem: role.isSystem,
    }));
  const rows = useMemo(() => initialUsers.map(toRow), [initialUsers]);

  const columns: DataTableColumn[] = [
    { accessorKey: "id", header: "用户ID", width: 140 },
    { accessorKey: "name", header: "姓名", width: 140 },
    { accessorKey: "email", header: "邮箱", width: 200 },
    { accessorKey: "dept", header: "部门", width: 140 },
    { accessorKey: "mobile", header: "手机号", width: 150 },
    { accessorKey: "roleName", header: "角色", width: 140 },
    {
      accessorKey: "status",
      header: "状态",
      width: 120,
      cell: row => statusLabel(String(row.status)),
    },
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
      key: "roleId",
      label: "角色",
      type: "select",
      options: roleOptions.map(option => ({
        label: option.label,
        value: option.value,
      })),
      defaultValue: roleOptions[0]?.value,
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

  const canManageSystemAdmin = isSystemAdmin;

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
    const targetRoleId =
      values.roleId || roleOptions.find(option => option.value)?.value;
    const selectedRole = roles.find(role => role.id === targetRoleId);
    if (!targetRoleId || !selectedRole) {
      throw new Error("请选择角色");
    }
    if (!isSystemAdmin && selectedRole.isSystem) {
      throw new Error("普通管理员不能分配系统管理员角色");
    }
    const payload = {
      name: values.name,
      email: values.email,
      dept: values.dept,
      mobile: values.mobile,
      roleId: targetRoleId,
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
    const targetRoleId = values.roleId;
    if (targetRoleId) {
      const selectedRole = roles.find(role => role.id === targetRoleId);
      if (!selectedRole) {
        throw new Error("角色不存在");
      }
      if (!isSystemAdmin && selectedRole.isSystem) {
        throw new Error("普通管理员不能将自己或他人提升为系统管理员");
      }
    }

    const payload = {
      name: values.name,
      dept: values.dept,
      mobile: values.mobile,
      roleId: targetRoleId,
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
        const targetIsSystem = Boolean(row.roleIsSystem);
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
