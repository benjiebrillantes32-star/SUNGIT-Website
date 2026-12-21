import { notFound } from "next/navigation";
import { getApps } from "@/lib/apps";
import { CheckoutForm } from "./CheckoutForm";

export const instant = false;

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const apps = await getApps();
  const app = apps.find((item) => item.id === id);
  if (!app) notFound();
  return <CheckoutForm app={app} />;
}
