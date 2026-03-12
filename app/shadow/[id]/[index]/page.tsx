import ShadowClient from "@/components/ShadowClient";
import { getTranscript } from "@/lib/data-store";

export default async function ShadowPage({ params }: { params: { id: string; index: string } }) {
  const transcript = await getTranscript(params.id);
  if (!transcript) {
    return <div className="card p-6">未找到 transcript，请返回首页重试。</div>;
  }
  const idx = Number(params.index || "0");
  return <ShadowClient transcript={transcript} initialIndex={Number.isNaN(idx) ? 0 : idx} />;
}
