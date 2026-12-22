import { Suspense } from "react";
import { connection } from "next/server";
import { getApps } from "@/lib/apps";
import { StoreHome } from "@/components/StoreHome";

async function HomeContent() {
  await connection();
  const apps = await getApps();
  return <StoreHome apps={apps} />;
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <HomeContent />
    </Suspense>
  );
}
