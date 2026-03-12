import { NextResponse } from "next/server";
import { processUploadedFile } from "@/lib/processors/pipeline";
import { toHumanError } from "@/lib/errors";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ message: "请上传文件。", code: "MISSING_FILE" }, { status: 400 });
    }
    const result = await processUploadedFile(file);
    return NextResponse.json(result);
  } catch (error) {
    const friendly = toHumanError(error);
    return NextResponse.json({ message: friendly.message, code: friendly.code }, { status: friendly.status });
  }
}
