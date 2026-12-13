"use client";

import { Compass, House } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel, Shell } from "@/components/ui/surface";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Shell className="max-w-lg">
        <Panel className="p-4">
          <EmptyState
            icon={Compass}
            title="404 — Page not found"
            description="The page you requested does not exist or has moved."
            action={{
              label: "Go Back Home",
              icon: House,
              iconWeight: "bold",
              onClick: () => router.push("/"),
            }}
          />
        </Panel>
      </Shell>
    </div>
  );
}
