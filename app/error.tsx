"use client";

import { ArrowCounterClockwise, Bug, House } from "@phosphor-icons/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CodeBlock } from "@/components/ui/code-block";
import { Accordion } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel, Shell } from "@/components/ui/surface";
import { toast } from "@/components/ui/toast-stack";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const errorText = `Error: ${error.message || "An unexpected error occurred"}${
    error.digest ? `\nDigest: ${error.digest}` : ""
  }${error.stack ? `\n\nStack:\n${error.stack}` : ""}`;

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Shell className="max-w-2xl">
        <Panel className="flex flex-col gap-4 p-4">
          <EmptyState
            tone="error"
            title="Something went wrong"
            description={error.message || "An unexpected error occurred while rendering this view."}
            action={{
              label: "Try Again",
              icon: ArrowCounterClockwise,
              iconWeight: "bold",
              onClick: reset,
            }}
            secondaryAction={{
              label: "Go Home",
              icon: House,
              onClick: () => router.push("/"),
            }}
          />

          <Accordion
            type="single"
            items={[
              {
                id: "stack",
                title: "Diagnostic details",
                icon: Bug,
                meta: error.digest ? `ID ${error.digest}` : undefined,
                content: (
                  <CodeBlock
                    bare
                    data={{
                      filename: "error.log",
                      language: "text",
                      code: errorText,
                    }}
                    collapseAfter={12}
                    onCopy={() => toast.success("Copied error details")}
                  />
                ),
              },
            ]}
          />
        </Panel>
      </Shell>
    </div>
  );
}
