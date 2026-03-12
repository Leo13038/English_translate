import { NextResponse } from "next/server";
import { processUrl } from "@/lib/processors/pipeline";
import { toHumanError } from "@/lib/errors";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { url?: string };
    if (!body.url) {
      return NextResponse.json({ message: "缺少 url 参数。", code: "MISSING_URL" }, { status: 400 });
    }
    const result = await processUrl(body.url.trim());
    return NextResponse.json(result);
  } catch (error) {
    const friendly = toHumanError(error);
    return NextResponse.json({ message: friendly.message, code: friendly.code }, { status: friendly.status });
  }
}
