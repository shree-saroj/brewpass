"use client";
// app/hub/[shopId]/page.tsx

import { use, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CafeHub from "@/app/components/CafeHub";

function HubContent({ params }: { params: Promise<{ shopId: string }> }) {
  const { shopId } = use(params);
  const searchParams = useSearchParams();
  const type = searchParams.get("type") || "table";
  return <CafeHub shopId={shopId} mode={type === "counter" || type === "scan" ? "scan" : "table"} />;
}

export default function UnifiedHubPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <HubContent params={params} />
    </Suspense>
  );
}
