export interface EventPoster {
  alt: string;
  eventDate: string; // ISO date string format
  forceGoLive?: boolean; // If true, bypass goLiveDays logic and show immediately
  goLiveDays?: number; // Number of days before event date to show flyer (default: 15)
  height: number;
  id: string;
  src: string;
  width: number;
}

export interface GroupedEventPoster {
  baseId: string;
  eventDate: string;
  posters: EventPoster[];
}

const NUMERIC_SUFFIX_REGEX = /\d+$/;

export function getEventBaseId(eventId: string): string {
  return eventId.replace(NUMERIC_SUFFIX_REGEX, "");
}

export function isEventInGroup(event: EventPoster, baseId: string): boolean {
  return getEventBaseId(event.id) === baseId;
}

export function removeEventGroup(
  events: EventPoster[],
  baseId: string
): EventPoster[] {
  return events.filter((event) => {
    return !isEventInGroup(event, baseId);
  });
}

export function replaceEventGroup(
  events: EventPoster[],
  baseId: string,
  replacementEvents: EventPoster[]
): EventPoster[] {
  return [...removeEventGroup(events, baseId), ...replacementEvents];
}

export function groupEventPosters(
  posters: EventPoster[]
): GroupedEventPoster[] {
  const groups = new Map<string, EventPoster[]>();

  // Group posters by their base ID (removing numeric suffix)
  for (const poster of posters) {
    const baseId = getEventBaseId(poster.id);
    if (!groups.has(baseId)) {
      groups.set(baseId, []);
    }
    groups.get(baseId)?.push(poster);
  }

  // Sort posters within each group by their numeric suffix
  return Array.from(groups.entries()).map(([baseId, groupPosters]) => {
    const sortedPosters = groupPosters.sort((a, b) => {
      const aNum = Number.parseInt(
        a.id.match(NUMERIC_SUFFIX_REGEX)?.[0] || "0",
        10
      );
      const bNum = Number.parseInt(
        b.id.match(NUMERIC_SUFFIX_REGEX)?.[0] || "0",
        10
      );
      return aNum - bNum;
    });

    return {
      baseId,
      posters: sortedPosters,
      eventDate: sortedPosters[0].eventDate,
    };
  });
}
