import { redirect } from "next/navigation";
import { getCurrentAdminUser, hasAnyAdmin } from "@/server/auth/session";
import SignInForm from "@/components/admin/auth/signin-form";

export default async function SignInPage({
  params,
}: {
  params: { locale: string };
}) {
  const { locale } = await params;
  const hasAdmin = await hasAnyAdmin();
  if (!hasAdmin) {
    redirect("/signup");
  }

  const admin = await getCurrentAdminUser();
  if (admin) {
    redirect("/");
  }

  return <SignInForm locale={locale} />;
}
