import { GoalDetail } from "./GoalDetail";

type PageProps = {
  params: { id: string };
};

export default function GoalDetailPage({ params }: PageProps) {
  return <GoalDetail id={params.id} />;
}
