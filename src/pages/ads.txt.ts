import { publisherId } from "../lib/ads";

export function GET() {
  const record = publisherId
    ? `google.com, ${publisherId.slice(3)}, DIRECT, f08c47fec0942fa0\n`
    : "";
  return new Response(record, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
