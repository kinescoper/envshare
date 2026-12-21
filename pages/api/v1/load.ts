import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { consumeRead } from "pkg/consume";

const redis = Redis.fromEnv();
export default async function handler(req: NextRequest) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return new NextResponse("id param is missing", { status: 400 });
  }
  const key = ["envshare", id].join(":");

  const [res, _] = await Promise.all([
    consumeRead(redis, key, ["encrypted", "iv", "salt"] as const),
    redis.incr("envshare:metrics:reads"),
  ]);
  if (!res) {
    return new NextResponse("Not Found", { status: 404 });
  }

  return NextResponse.json({
    iv: res.data.iv,
    encrypted: res.data.encrypted,
    remainingReads: res.remainingReads,
    salt: res.data.salt,
  });
}

export const config = {
  runtime: "edge",
};
