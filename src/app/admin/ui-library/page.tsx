"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@ui/patterns/pageHeader";
import { UiGallery } from "@/components/uiGallery";
import { Stack } from "./page.styled";

function Gallery() {
  const initialId = useSearchParams().get("component") ?? undefined;
  return <UiGallery initialId={initialId} />;
}

export default function UiLibraryPage() {
  return (
    <Stack>
      <PageHeader
        title="UI library"
        description="Every shared component, live, with its options. Change an option and the component and its code change."
      />
      <Suspense fallback={null}>
        <Gallery />
      </Suspense>
    </Stack>
  );
}
