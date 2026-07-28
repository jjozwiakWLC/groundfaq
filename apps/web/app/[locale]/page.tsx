import { auth } from "@/lib/auth";
import { redirect } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function RootPage({ params }: Props) {
  const { locale } = await params;
  const session = await auth();

  if (session?.user) {
    return redirect({ href: "/dashboard", locale });
  }

  return redirect({ href: "/login", locale });
}
