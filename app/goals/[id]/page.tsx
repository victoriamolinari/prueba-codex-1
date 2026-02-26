import { GoalDetail } from "./GoalDetail";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function GoalDetailPage({ params }: PageProps) {
  const resolved = await params;
  return <GoalDetail id={resolved.id} />;
}
