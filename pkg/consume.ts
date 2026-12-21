import type { Redis } from "@upstash/redis";

/**
 * Reads the requested fields and consumes one read in a single atomic step.
 * The key is deleted together with the last allowed read, so concurrent requests can't exceed the limit.
 * Returns {-1} as remaining reads when the secret has no read limit.
 */
const script = `
local values = redis.call("HMGET", KEYS[1], unpack(ARGV))
if not values[1] then
  return nil
end
local remaining = -1
local reads = redis.call("HGET", KEYS[1], "remainingReads")
if reads and reads ~= "null" and reads ~= "" then
  local n = tonumber(reads)
  if not n or n < 1 then
    redis.call("DEL", KEYS[1])
    return nil
  end
  remaining = n - 1
  if remaining == 0 then
    redis.call("DEL", KEYS[1])
  else
    redis.call("HSET", KEYS[1], "remainingReads", remaining)
  end
end
for i = 1, #ARGV do
  if not values[i] then
    values[i] = ""
  end
end
table.insert(values, remaining)
-- a single JSON string, so the client's automatic deserialization can't alter the values
return cjson.encode(values)
`;

export async function consumeRead<F extends string>(
  redis: Redis,
  key: string,
  fields: readonly F[],
): Promise<{ data: Record<F, string | null>; remainingReads: number | null } | null> {
  const res = await redis.eval<string[], (string | number)[] | null>(script, [key], [...fields]);
  if (!res) {
    return null;
  }
  const data = {} as Record<F, string | null>;
  fields.forEach((f, i) => {
    const v = res[i];
    data[f] = typeof v === "string" && v !== "" ? v : null;
  });
  const remaining = Number(res[fields.length]);
  return { data, remainingReads: remaining < 0 ? null : remaining };
}
