import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getApps } from "@/lib/apps";
import { CheckoutForm } from "./CheckoutForm";

async function CheckoutContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const apps = await getApps();
  const app = apps.find((item) => item.id === id);
  if (!app) notFound();
  return <CheckoutForm app={app} />;
}

export default function CheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent params={params} />
    </Suspense>
  );
}
