import { Spotlight } from "@/components/marketing/effects/spotlight";
import { BackgroundBeams } from "@/components/marketing/effects/background-beams";
import { Link } from "@/i18n/routing";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg-dark)] px-4 py-12 text-white">
      <Spotlight className="opacity-70" />
      <BackgroundBeams className="opacity-50" />
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[var(--surface-dark)]/90 p-8 backdrop-blur">
        <Link href="/" className="font-display mb-6 block text-center text-2xl font-semibold text-white">
          GroundFAQ
        </Link>
        {children}
      </div>
    </div>
  );
}
