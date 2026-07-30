import { Link } from "@/i18n/routing";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">
        <Link
          href="/"
          className="font-display mb-6 block text-center text-2xl font-semibold text-[var(--ink)]"
        >
          GroundFAQ
        </Link>
        {children}
      </div>
    </div>
  );
}
