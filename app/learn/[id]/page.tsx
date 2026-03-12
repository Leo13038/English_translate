import LearnClient from "@/components/LearnClient";
import { getTranscript } from "@/lib/data-store";

export default async function LearnPage({ params }: { params: { id: string } }) {
  const transcript = await getTranscript(params.id);
  if (!transcript) {
    return <div className="card p-6">未找到该任务结果，请返回首页重新处理。</div>;
  }
  return <LearnClient transcript={transcript} />;
}
