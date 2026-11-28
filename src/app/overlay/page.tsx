import React, { Suspense } from "react";
import { OverlayClient } from "@/components/OverlayClient";

export default function OverlayPage() {
  return (
    <Suspense fallback={<div className="bg-transparent" />}>
      <OverlayClient />
    </Suspense>
  );
}
