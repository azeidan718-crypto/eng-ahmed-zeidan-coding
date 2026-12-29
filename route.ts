import { NextRequest } from "next/server";
import { simulateCodeExecution } from "@/lib/ai-engine";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      code?: string;
      expectedOutput?: string;
    };
    const result = simulateCodeExecution(
      body.code || "",
      body.expectedOutput || "تم التنفيذ بنجاح."
    );
    return Response.json(result);
  } catch {
    return Response.json({ error: "تعذر تنفيذ الكود" }, { status: 500 });
  }
}
