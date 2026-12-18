import { NextResponse } from "next/server";
import { runtimeClient } from "@/lib/api/reposage-runtime";
import { parserClient } from "@/lib/api/reposage-parser";

export async function GET() {
  const [reposageResult, parserResult] = await Promise.allSettled([
    runtimeClient.healthReady(),
    parserClient.health(),
  ]);
  return NextResponse.json({
    reposage: reposageResult.status === "fulfilled" ? reposageResult.value : null,
    parser: parserResult.status === "fulfilled" ? parserResult.value : null,
  });
}
