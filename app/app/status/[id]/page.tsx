import { StatusPoller } from "./StatusPoller";

export const instant = false;

export default async function StatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StatusPoller orderId={id} />;
}
