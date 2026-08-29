import Link from "next/link";
import { Layers } from "lucide-react";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="bg-background flex min-h-svh flex-col items-center justify-center gap-8 px-4 py-10">
      <Link href="/" className="flex items-center gap-2">
        <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg">
          <Layers className="size-4" />
        </span>
        <span className="text-lg font-semibold tracking-tight">Clarify</span>
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
