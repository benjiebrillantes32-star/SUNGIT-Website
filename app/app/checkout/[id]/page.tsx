import { notFound } from "next/navigation";
import { apps } from "@/lib/config";
import { CheckoutForm } from "./CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const app = apps.find((item) => item.id === id);
  if (!app) notFound();
  return <CheckoutForm app={app} />;
}
