import { NextResponse } from "next/server";
import { getTranscript } from "@/lib/data-store";

export const runtime = "nodejs";

export async function GET(_: Request, context: { params: { id: string } }) {
  const transcript = await getTranscript(context.params.id);
  if (!transcript) {
    return NextResponse.json({ message: "未找到 transcript。" }, { status: 404 });
  }
  return NextResponse.json(transcript);
}
