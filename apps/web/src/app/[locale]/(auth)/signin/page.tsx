"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@iroy/ui/components/card";
import { Button } from "@iroy/ui/components/button";
import { Input } from "@iroy/ui/components/input";
import { Label } from "@iroy/ui/components/label";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { Loader2 } from "@iroy/ui/icons";

export default function SignInPage() {
  const locale = useLocale();
  const router = useRouter();
  const { status } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(`/${locale}`);
    }
  }, [locale, router, status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const result = await signIn("credentials", {
      redirect: false,
      email,
      password,
      callbackUrl: `/${locale}`,
    });

    setLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    router.replace(`/${locale}`);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-12">
      <div className="grid w-full gap-10 lg:grid-cols-2 lg:items-center">
        <div className="space-y-4">
          <p className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium">
            Admin Console
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            欢迎登录管理后台
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            使用管理员邮箱与密码进入系统，统一管理用户、角色、菜单与监控日志。
          </p>
          <div className="text-muted-foreground grid gap-3 text-sm">
            <div className="rounded-lg border border-dashed p-4">
              <div className="text-foreground font-semibold">体验账号</div>
              <div className="mt-1">邮箱：admin@example.com</div>
              <div>密码：admin</div>
            </div>
            <p className="text-xs">
              登录成功后将自动跳转至仪表盘；未登录访问受保护路由会被重定向到本页。
            </p>
          </div>
        </div>

        <Card className="border-primary/10 shadow-primary/5 border shadow-lg">
          <CardHeader className="space-y-2">
            <CardTitle>管理员登录</CardTitle>
            <CardDescription>
              输入邮箱与密码后提交，系统会校验凭证并进入首页。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="email">邮箱</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="admin@example.com"
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密码</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="请输入密码"
                  required
                  autoComplete="current-password"
                />
              </div>
              {error && (
                <p className="text-destructive bg-destructive/10 rounded-md px-3 py-2 text-sm">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                登录
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
