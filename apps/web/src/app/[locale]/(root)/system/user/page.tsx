import { listAdmins } from "@/server/auth/users";
import { listRoles } from "@/server/auth/roles";
import { AdminUserTable } from "@/components/admin/admin-user-table";

export default async function UserPage({
  params,
}: {
  params: { locale: string };
}) {
  await params;
  const users = await listAdmins();
  const roles = await listRoles();

  return (
    <div className="space-y-6 overflow-x-hidden px-6 pb-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold">用户管理</h1>
        <p className="text-muted-foreground">
          维护系统管理员和普通管理员，支持搜索、批量操作与导出。
        </p>
      </div>

      <AdminUserTable initialUsers={users} roles={roles} />
    </div>
  );
}
