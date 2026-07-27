import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { z } from "zod";

const entrySchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    version: z.string().min(1).optional(),
    kind: z.enum(["release", "backfill"]),
    title: z.string().min(1),
    summary: z.string().min(1),
    changes: z.array(z.string().min(1)).min(1),
  })
  .strict();

const changelogSchema = z
  .object({
    schemaVersion: z.literal(1),
    title: z.string().min(1),
    entries: z.array(entrySchema),
  })
  .strict()
  .superRefine((value, context) => {
    const ids = new Set<string>();
    let previousDate: string | undefined;

    for (const [index, entry] of value.entries.entries()) {
      const parsedDate = new Date(`${entry.date}T00:00:00Z`);
      if (
        Number.isNaN(parsedDate.valueOf()) ||
        parsedDate.toISOString().slice(0, 10) !== entry.date
      ) {
        context.addIssue({
          code: "custom",
          message: `Invalid CMS changelog date: ${entry.date}`,
          path: ["entries", index, "date"],
        });
      }

      if (ids.has(entry.id)) {
        context.addIssue({
          code: "custom",
          message: `Duplicate CMS changelog entry ID: ${entry.id}`,
          path: ["entries", index, "id"],
        });
      }
      ids.add(entry.id);

      if (previousDate && entry.date > previousDate) {
        context.addIssue({
          code: "custom",
          message: "CMS changelog entries must be newest-first.",
          path: ["entries", index, "date"],
        });
      }
      previousDate = entry.date;
    }
  });

export type CmsChangelog = z.infer<typeof changelogSchema>;

export async function loadCmsChangelog(): Promise<CmsChangelog> {
  const source = await readFile(
    resolve(process.cwd(), "CMS_CHANGELOG.json"),
    "utf8"
  );

  return changelogSchema.parse(JSON.parse(source));
}
