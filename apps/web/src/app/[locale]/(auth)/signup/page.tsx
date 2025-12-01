import { redirect } from "next/navigation";
import { getCurrentAdminUser, hasAnyAdmin } from "@/server/auth/session";
import SignupForm from "@/components/admin/auth/signup-form";

export default async function SignupPage({
  params,
}: {
  params: { locale: string };
}) {
  const { locale } = await params;
  const hasAdmin = await hasAnyAdmin();
  if (hasAdmin) {
    redirect("/signin");
  }

  const admin = await getCurrentAdminUser();
  if (admin) {
    redirect("/");
  }

  return <SignupForm locale={locale} />;
}
