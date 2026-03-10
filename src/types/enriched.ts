import type { Ausleihvorgaenge, BuchAusleihen } from './app';

export type EnrichedAusleihvorgaenge = Ausleihvorgaenge & {
  ausleiherName: string;
  buchName: string;
};

export type EnrichedBuchAusleihen = BuchAusleihen & {
  ausleiher_auswahlName: string;
  buch_auswahlName: string;
};
