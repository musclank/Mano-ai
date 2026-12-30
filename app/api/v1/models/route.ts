import { models } from "@/lib/models";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalogue = models.flatMap((group) =>
    group.models.map((model) => ({
      displayName: model.name,
      provider: group.provider,
      category: model.category,
      availability: "catalogue-only" as const,
    })),
  );

  return Response.json(
    {
      object: "list",
      data: catalogue,
      source: "illustrative",
      note: "These entries are display catalogue data, not verified provider model IDs or live availability.",
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
