import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TopTabs } from "@/components/top-tabs";
import { UserMenu } from "@/components/user-menu";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-primary px-6 text-primary-foreground">
        <Link href="/inicio" className="flex items-center gap-3">
          <Image
            src="/icono_simetrico_512x512.png"
            alt="Humoller Inmobiliaria"
            width={44}
            height={44}
            priority
          />
          <span className="text-base font-semibold">Humoller Inmobiliaria</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-white/20"
          >
            <ExternalLink className="h-4 w-4" />
            Ver sitio
          </Link>
          <UserMenu email={user.email ?? ""} />
        </div>
      </header>
      <TopTabs />
      <main className="min-h-0 flex-1 overflow-auto bg-background p-6">{children}</main>
    </div>
  );
}
