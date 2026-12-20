import { Compass } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <EmptyState
        icon={<Compass aria-hidden="true" />}
        title="Page not found"
        description="This foundation or component route does not exist in the RemOS UI showcase."
        action={
          <Button asChild variant="secondary">
            <Link href="/">Back to Introduction</Link>
          </Button>
        }
      />
    </div>
  );
}
