import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getApps } from "@/lib/apps";
import { CheckoutForm } from "./CheckoutForm";

export default async function CheckoutPage({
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
