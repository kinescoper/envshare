import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { z } from "zod";
import { consumeRead } from "pkg/consume";

const responseValidation = z.union([
  z.object({
    data: z.object({
      remainingReads: z.number().int().optional(),
      secret: z.string(),
    }),
  }),
  z.object({
    error: z.string(),
  }),
]);

const redis = Redis.fromEnv();
export default async function handler(req: NextRequest): Promise<NextResponse> {
  try {
    if (req.method !== "GET") {
      return NextResponse.json({ error: "Method Not Allowed" }, { status: 405 });
    }
    const id = new URL(req.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing `id` parameter" }, { status: 400 });
    }

    const redisKey = ["envshare", id].join(":");

    const [res, _] = await Promise.all([
      consumeRead(redis, redisKey, ["secret"] as const),
      redis.incr("envshare:metrics:reads"),
    ]);

    if (!res || res.data.secret === null) {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }
    const { remainingReads } = res;

    return NextResponse.json({ data: { secret: res.data.secret, remainingReads: remainingReads ?? undefined } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export const config = {
  runtime: "edge",
};
