import { NextResponse } from "next/server";
import { getTranscript } from "@/lib/data-store";
import { toJson, toSrt, toTxt } from "@/lib/export";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const format = searchParams.get("format") || "txt";

  if (!id) {
    return NextResponse.json({ message: "缺少 id 参数。" }, { status: 400 });
  }

  const transcript = await getTranscript(id);
  if (!transcript) {
    return NextResponse.json({ message: "未找到 transcript。" }, { status: 404 });
  }

  let body = "";
  let contentType = "text/plain; charset=utf-8";
  let ext = "txt";

  if (format === "srt") {
    body = toSrt(transcript);
    ext = "srt";
  } else if (format === "json") {
    body = toJson(transcript);
    contentType = "application/json; charset=utf-8";
    ext = "json";
  } else {
    body = toTxt(transcript);
  }

  return new NextResponse(body, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${transcript.id}.${ext}"`
    }
  });
}
