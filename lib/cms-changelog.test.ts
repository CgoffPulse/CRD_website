import { describe, expect, it } from "bun:test";
import { loadCmsChangelog } from "@/lib/cms-changelog";

describe("CMS changelog", () => {
  it("loads the repository-owned operator history", async () => {
    const changelog = await loadCmsChangelog();
    const ids = changelog.entries.map((entry) => entry.id);
    const dates = changelog.entries.map((entry) => entry.date);

    expect(changelog.schemaVersion).toBe(1);
    expect(changelog.entries.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    expect(dates).toEqual(dates.toSorted().reverse());
  });
});
