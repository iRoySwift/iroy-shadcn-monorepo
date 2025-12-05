"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@iroy/ui/components/card";
import { Badge } from "@iroy/ui/components/badge";
import { Button } from "@iroy/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@iroy/ui/components/table";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "@iroy/ui/recharts";
import { Bell, ArrowUpRight, ArrowDownRight, Sparkles } from "@iroy/ui/icons";
import { Link } from "@/i18n/navigation";

const loginData = [
  { day: "周一", login: 32, logout: 12 },
  { day: "周二", login: 45, logout: 16 },
  { day: "周三", login: 40, logout: 20 },
  { day: "周四", login: 60, logout: 24 },
  { day: "周五", login: 52, logout: 21 },
  { day: "周六", login: 38, logout: 15 },
  { day: "周日", login: 28, logout: 10 },
];

type HomeNotice = {
  id: string | number;
  title: string;
  type: string;
  status: string;
  createdAt: string;
};

const fallbackNotices: HomeNotice[] = [
  {
    id: 1,
    title: "系统升级维护通知",
    type: "公告",
    status: "进行中",
    createdAt: "2024-11-01 09:00",
  },
  {
    id: 2,
    title: "权限调整：部分菜单将迁移",
    type: "提醒",
    status: "已发布",
    createdAt: "2024-10-28 16:30",
  },
  {
    id: 3,
    title: "安全策略更新：请重置密码",
    type: "安全",
    status: "进行中",
    createdAt: "2024-10-25 10:00",
  },
];

const quickStats = [
  { label: "今日登录", value: 124, trend: "+12%", positive: true },
  { label: "今日退出", value: 32, trend: "-5%", positive: false },
  { label: "待处理公告", value: 6, trend: "新增 2 条", positive: true },
  { label: "在线用户", value: 18, trend: "实时", positive: true },
];

export default function HomePage() {
  const [notices, setNotices] = useState<HomeNotice[]>(fallbackNotices);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/admin/notices?page=1&pageSize=3", {
          credentials: "include",
        });
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data?.data) ? data.data : [];
        if (items.length === 0) return;
        const mapped: HomeNotice[] = items.map(
          (item: Record<string, unknown>) => ({
            id: (item.id as string) ?? crypto.randomUUID(),
            title: (item.title as string) ?? "",
            type: (item.typeLabel as string) ?? (item.type as string) ?? "",
            status:
              (item.statusLabel as string) ?? (item.status as string) ?? "",
            createdAt:
              (item.createdAt as string | undefined)
                ?.replace("T", " ")
                .replace("Z", "") ?? "",
          })
        );
        setNotices(mapped.slice(0, 3));
      } catch {
        // ignore errors, keep fallback
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs uppercase">
            Dashboard
          </Badge>
          <Badge variant="outline" className="text-xs uppercase">
            Admin
          </Badge>
        </div>
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              系统首页 · 通知与登录概览
            </h1>
            <p className="text-muted-foreground">
              查看最新公告、用户登录趋势与在线概况，快速进入各业务模块。
            </p>
          </div>
          <Button size="sm" className="w-fit">
            <Sparkles className="mr-2 h-4 w-4" />
            创建公告
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {quickStats.map(stat => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardDescription>{stat.label}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-3xl font-bold">{stat.value}</div>
              <div
                className={`flex items-center gap-1 text-sm ${
                  stat.positive ? "text-emerald-600" : "text-amber-600"
                }`}>
                {stat.positive ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                {stat.trend}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>每日登录 / 退出趋势</CardTitle>
              <CardDescription>最近 7 天登录与退出折线统计</CardDescription>
            </div>
            <Badge variant="outline">实时</Badge>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={loginData}>
                <defs>
                  <linearGradient id="login" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="hsl(var(--primary))"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(var(--primary))"
                      stopOpacity={0.05}
                    />
                  </linearGradient>
                  <linearGradient id="logout" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="hsl(var(--secondary-foreground))"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(var(--secondary-foreground))"
                      stopOpacity={0.05}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="login"
                  stroke="hsl(var(--primary))"
                  fill="url(#login)"
                  strokeWidth={2}
                  name="登录次数"
                />
                <Area
                  type="monotone"
                  dataKey="logout"
                  stroke="hsl(var(--secondary-foreground))"
                  fill="url(#logout)"
                  strokeWidth={2}
                  name="退出次数"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>通知公告</CardTitle>
              <CardDescription>最新 3 条系统公告</CardDescription>
            </div>
            <Badge>
              <Bell className="mr-1 h-3.5 w-3.5" />
              {notices.length}
            </Badge>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>标题</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notices.map(item => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === "已发布" ? "secondary" : "default"
                        }>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.createdAt}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>快捷入口</CardTitle>
            <CardDescription>常用操作一键直达</CardDescription>
          </div>
          <Button variant="outline" size="sm">
            查看全部
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-4">
            {[
              { label: "用户管理", href: "/system/user" },
              { label: "角色管理", href: "/system/role" },
              { label: "菜单管理", href: "/system/menu" },
              { label: "操作日志", href: "/monitor/operlog" },
            ].map(item => (
              <Button
                key={item.label}
                asChild
                variant="secondary"
                className="justify-between">
                <Link href={item.href}>
                  {item.label}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
