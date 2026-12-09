import { Suspense } from "react";
import { SearchPage } from "@/components/searchPage";

export default function Page() {
  // SearchPage reads `?in=` to pick a list, which needs a Suspense boundary.
  return (
    <Suspense>
      <SearchPage />
    </Suspense>
  );
}
