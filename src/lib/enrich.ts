import type { EnrichedAusleihvorgaenge, EnrichedBuchAusleihen } from '@/types/enriched';
import type { Ausleiher, Ausleihvorgaenge, BuchAusleihen, Buecher } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface AusleihvorgaengeMaps {
  ausleiherMap: Map<string, Ausleiher>;
  buecherMap: Map<string, Buecher>;
}

export function enrichAusleihvorgaenge(
  ausleihvorgaenge: Ausleihvorgaenge[],
  maps: AusleihvorgaengeMaps
): EnrichedAusleihvorgaenge[] {
  return ausleihvorgaenge.map(r => ({
    ...r,
    ausleiherName: resolveDisplay(r.fields.ausleiher, maps.ausleiherMap, 'vorname', 'nachname'),
    buchName: resolveDisplay(r.fields.buch, maps.buecherMap, 'autor'),
  }));
}

interface BuchAusleihenMaps {
  ausleiherMap: Map<string, Ausleiher>;
  buecherMap: Map<string, Buecher>;
}

export function enrichBuchAusleihen(
  buchAusleihen: BuchAusleihen[],
  maps: BuchAusleihenMaps
): EnrichedBuchAusleihen[] {
  return buchAusleihen.map(r => ({
    ...r,
    ausleiher_auswahlName: resolveDisplay(r.fields.ausleiher_auswahl, maps.ausleiherMap, 'vorname', 'nachname'),
    buch_auswahlName: resolveDisplay(r.fields.buch_auswahl, maps.buecherMap, 'autor'),
  }));
}
