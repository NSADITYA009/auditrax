"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function ErrorContent() {
  const params = useSearchParams();
  const error = params.get("error");

  return (
    <div>
      <h1>Authentication Error</h1>
      <p>{error}</p>
    </div>
  );
}

export default function ErrorPage() {
  return (
    <Suspense fallback={<div>Authentication Error</div>}>
      <ErrorContent />
    </Suspense>
  );
}
