import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SchemeNotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="mt-3 text-2xl font-semibold">Scheme not found</h1>
      <p className="mt-2 text-muted-foreground">
        That scheme may have been removed or renamed.
      </p>
      <Button className="mt-6" asChild>
        <Link href="/schemes">Browse schemes</Link>
      </Button>
    </div>
  );
}
