import { MarketingNav } from "@/components/marketing/MarketingNav";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full bg-[var(--bg-light)]">
      <MarketingNav />
      {children}
      <footer className="border-t border-[var(--border-light)] px-5 py-8 text-sm text-[var(--muted-on-light)]">
        © {new Date().getFullYear()} GroundFAQ
      </footer>
    </div>
  );
}
