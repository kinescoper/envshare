import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { generateId } from "pkg/id";
import { z } from "zod";

// The ui limits uploads to 16kb, base58 and the auth tag add some overhead.
export const MAX_ENCRYPTED_LENGTH = 64 * 1024;
const MAX_TTL = 30758400; // 1 year
const MAX_READS = 1000;

const base58 = /^[1-9A-HJ-NP-Za-km-z]+$/;

const requestValidation = z.object({
  encrypted: z.string().min(1).max(MAX_ENCRYPTED_LENGTH).regex(base58),
  // 0 means no expiration
  ttl: z.number().int().min(0).max(MAX_TTL).nullish(),
  // 0 means unlimited reads
  reads: z.number().int().min(0).max(MAX_READS).nullish(),
  iv: z.string().min(1).max(64).regex(base58),
  // only set for password protected secrets, the password itself never leaves the client
  salt: z.string().min(1).max(64).regex(base58).optional(),
});

const redis = Redis.fromEnv();
export default async function handler(req: NextRequest) {
  if (req.method !== "POST") {
    return new NextResponse("Method Not Allowed", { status: 405 });
  }
  const parsed = requestValidation.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new NextResponse(`Invalid request: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}`, {
      status: 400,
    });
  }
  const { encrypted, ttl, reads, iv, salt } = parsed.data;

  const id = generateId();
  const key = ["envshare", id].join(":");

  const tx = redis.multi();

  tx.hset(key, {
    remainingReads: reads && reads > 0 ? reads : null,
    encrypted,
    iv,
    ...(salt ? { salt } : {}),
  });
  if (ttl) {
    tx.expire(key, ttl);
  }
  tx.incr("envshare:metrics:writes");

  await tx.exec();

  return NextResponse.json({ id });
}

export const config = {
  runtime: "edge",
};
