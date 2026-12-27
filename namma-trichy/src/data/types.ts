import type { Text } from "@/lib/i18n";
import type { SourceId } from "./sources";

export type Kind = "temple" | "church" | "fort" | "water" | "museum";

/** How firmly the source states it. Anything but "stated" is labelled on the page. */
export type Certainty = "stated" | "tradition" | "disputed";

export type Claim = { text: Text; source: SourceId; certainty: Certainty };

export type Place = {
  slug: string;
  name: Text;
  kind: Kind;
  /** One line for lists and map cards. Must follow from the claims below. */
  summary: Text;
  lat: number;
  lng: number;
  positionSource: SourceId;
  claims: Claim[];
};

export type TimelineEntry = Claim & {
  /** Sorts the timeline. Negative means BCE. */
  year: number;
  when: Text;
  places?: string[];
};
