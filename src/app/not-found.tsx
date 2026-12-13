import Link from "next/link";

import { Bloop } from "@/components/brand/bloop";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-10 text-center">
      <Bloop mood="confused" />
      <h1 className="text-5xl font-bold">Lost in space</h1>
      <p className="text-muted-foreground">We couldn&apos;t find that page. The quiz may have been unpublished, or the link has a typo.</p>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/">Back home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/explore">Explore quizzes</Link>
        </Button>
      </div>
    </div>
  );
}
