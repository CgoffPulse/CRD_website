import { describe, expect, test } from "bun:test";
import {
  getEventBaseId,
  removeEventGroup,
  replaceEventGroup,
} from "./event-posters.ts";

function eventPoster(id) {
  return {
    alt: id,
    eventDate: "2026-06-01",
    height: 1600,
    id,
    src: `https://example.com/${id}.jpg`,
    width: 1200,
  };
}

describe("event poster group mutations", () => {
  test("gets the base id for single and multi-page event posters", () => {
    expect(getEventBaseId("spring-fair")).toBe("spring-fair");
    expect(getEventBaseId("spring-fair1")).toBe("spring-fair");
    expect(getEventBaseId("spring-fair2")).toBe("spring-fair");
  });

  test("removes only the deleted event group", () => {
    const posters = [
      eventPoster("spring-fair1"),
      eventPoster("spring-fair2"),
      eventPoster("summer-market"),
      eventPoster("fall-gala1"),
      eventPoster("fall-gala2"),
    ];

    expect(removeEventGroup(posters, "spring-fair")).toEqual([
      eventPoster("summer-market"),
      eventPoster("fall-gala1"),
      eventPoster("fall-gala2"),
    ]);
  });

  test("replaces one event group without dropping unrelated groups", () => {
    const posters = [
      eventPoster("spring-fair1"),
      eventPoster("spring-fair2"),
      eventPoster("summer-market"),
    ];
    const replacementPosters = [
      eventPoster("spring-fair1"),
      eventPoster("spring-fair2"),
      eventPoster("spring-fair3"),
    ];

    expect(
      replaceEventGroup(posters, "spring-fair", replacementPosters)
    ).toEqual([eventPoster("summer-market"), ...replacementPosters]);
  });
});
