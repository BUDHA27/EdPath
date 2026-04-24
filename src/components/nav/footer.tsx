import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              <span className="font-semibold tracking-tight">EdPath</span>
            </div>
            <p className="mt-3 max-w-md text-sm text-muted-foreground">
              Discover every scholarship, skill program, and education loan you&apos;re eligible for.
              Built for India&apos;s students, aligned with SDG 4 — Quality Education.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold">Explore</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/schemes" className="hover:text-foreground">Browse schemes</Link></li>
              <li><Link href="/impact" className="hover:text-foreground">Income impact</Link></li>
              <li><Link href="/about" className="hover:text-foreground">About</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold">Account</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/signin" className="hover:text-foreground">Sign in</Link></li>
              <li><Link href="/signup" className="hover:text-foreground">Create account</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <div>© {new Date().getFullYear()} EdPath · A minor project demo.</div>
          <div>Aligned with SDG 4 · Built for India&apos;s students</div>
        </div>
      </div>
    </footer>
  );
}
