import { simulateCodeExecution } from "@/lib/ai-engine";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  return Response.json(
    simulateCodeExecution(String(body?.code ?? ""), String(body?.expectedOutput ?? ""))
  );
}
