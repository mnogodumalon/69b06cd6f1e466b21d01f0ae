// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS, LOOKUP_OPTIONS, FIELD_TYPES } from '@/types/app';
import type { Buecher, Ausleiher, Ausleihvorgaenge, BuchAusleihen } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: unknown): string | null {
  if (!url) return null;
  if (typeof url !== 'string') return null;
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

/** Upload a file to LivingApps. Returns the file URL for use in record fields. */
export async function uploadFile(file: File | Blob, filename?: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file, filename ?? (file instanceof File ? file.name : 'upload'));
  const res = await fetch(`${API_BASE_URL}/files`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  if (!res.ok) throw new Error(`File upload failed: ${res.status}`);
  const data = await res.json();
  return data.url;
}

function enrichLookupFields<T extends { fields: Record<string, unknown> }>(
  records: T[], entityKey: string
): T[] {
  const opts = LOOKUP_OPTIONS[entityKey];
  if (!opts) return records;
  return records.map(r => {
    const fields = { ...r.fields };
    for (const [fieldKey, options] of Object.entries(opts)) {
      const val = fields[fieldKey];
      if (typeof val === 'string') {
        const m = options.find(o => o.key === val);
        fields[fieldKey] = m ?? { key: val, label: val };
      } else if (Array.isArray(val)) {
        fields[fieldKey] = val.map(v => {
          if (typeof v === 'string') {
            const m = options.find(o => o.key === v);
            return m ?? { key: v, label: v };
          }
          return v;
        });
      }
    }
    return { ...r, fields } as T;
  });
}

/** Normalize fields for API writes: strip lookup objects to keys, fix date formats. */
export function cleanFieldsForApi(
  fields: Record<string, unknown>,
  entityKey: string
): Record<string, unknown> {
  const clean: Record<string, unknown> = { ...fields };
  for (const [k, v] of Object.entries(clean)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && 'key' in v) clean[k] = (v as any).key;
    if (Array.isArray(v)) clean[k] = v.map((item: any) => item && typeof item === 'object' && 'key' in item ? item.key : item);
  }
  const types = FIELD_TYPES[entityKey];
  if (types) {
    for (const [k, ft] of Object.entries(types)) {
      const val = clean[k];
      if (typeof val !== 'string' || !val) continue;
      if (ft === 'date/datetimeminute') clean[k] = val.slice(0, 16);
      else if (ft === 'date/date') clean[k] = val.slice(0, 10);
    }
  }
  return clean;
}

let _cachedUserProfile: Record<string, unknown> | null = null;

export async function getUserProfile(): Promise<Record<string, unknown>> {
  if (_cachedUserProfile) return _cachedUserProfile;
  const raw = await callApi('GET', '/user');
  const skip = new Set(['id', 'image', 'lang', 'gender', 'title', 'fax', 'menus', 'initials']);
  const data: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v != null && !skip.has(k)) data[k] = v;
  }
  _cachedUserProfile = data;
  return data;
}

export class LivingAppsService {
  // --- BUECHER ---
  static async getBuecher(): Promise<Buecher[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.BUECHER}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Buecher[];
    return enrichLookupFields(records, 'buecher');
  }
  static async getBuecherEntry(id: string): Promise<Buecher | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.BUECHER}/records/${id}`);
    const record = { record_id: data.id, ...data } as Buecher;
    return enrichLookupFields([record], 'buecher')[0];
  }
  static async createBuecherEntry(fields: Buecher['fields']) {
    return callApi('POST', `/apps/${APP_IDS.BUECHER}/records`, { fields });
  }
  static async updateBuecherEntry(id: string, fields: Partial<Buecher['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.BUECHER}/records/${id}`, { fields });
  }
  static async deleteBuecherEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.BUECHER}/records/${id}`);
  }

  // --- AUSLEIHER ---
  static async getAusleiher(): Promise<Ausleiher[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.AUSLEIHER}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Ausleiher[];
    return enrichLookupFields(records, 'ausleiher');
  }
  static async getAusleiherEntry(id: string): Promise<Ausleiher | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.AUSLEIHER}/records/${id}`);
    const record = { record_id: data.id, ...data } as Ausleiher;
    return enrichLookupFields([record], 'ausleiher')[0];
  }
  static async createAusleiherEntry(fields: Ausleiher['fields']) {
    return callApi('POST', `/apps/${APP_IDS.AUSLEIHER}/records`, { fields });
  }
  static async updateAusleiherEntry(id: string, fields: Partial<Ausleiher['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.AUSLEIHER}/records/${id}`, { fields });
  }
  static async deleteAusleiherEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.AUSLEIHER}/records/${id}`);
  }

  // --- AUSLEIHVORGAENGE ---
  static async getAusleihvorgaenge(): Promise<Ausleihvorgaenge[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.AUSLEIHVORGAENGE}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Ausleihvorgaenge[];
    return enrichLookupFields(records, 'ausleihvorgaenge');
  }
  static async getAusleihvorgaengeEntry(id: string): Promise<Ausleihvorgaenge | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.AUSLEIHVORGAENGE}/records/${id}`);
    const record = { record_id: data.id, ...data } as Ausleihvorgaenge;
    return enrichLookupFields([record], 'ausleihvorgaenge')[0];
  }
  static async createAusleihvorgaengeEntry(fields: Ausleihvorgaenge['fields']) {
    return callApi('POST', `/apps/${APP_IDS.AUSLEIHVORGAENGE}/records`, { fields });
  }
  static async updateAusleihvorgaengeEntry(id: string, fields: Partial<Ausleihvorgaenge['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.AUSLEIHVORGAENGE}/records/${id}`, { fields });
  }
  static async deleteAusleihvorgaengeEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.AUSLEIHVORGAENGE}/records/${id}`);
  }

  // --- BUCH_AUSLEIHEN ---
  static async getBuchAusleihen(): Promise<BuchAusleihen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.BUCH_AUSLEIHEN}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as BuchAusleihen[];
    return enrichLookupFields(records, 'buch_ausleihen');
  }
  static async getBuchAusleihenEntry(id: string): Promise<BuchAusleihen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.BUCH_AUSLEIHEN}/records/${id}`);
    const record = { record_id: data.id, ...data } as BuchAusleihen;
    return enrichLookupFields([record], 'buch_ausleihen')[0];
  }
  static async createBuchAusleihenEntry(fields: BuchAusleihen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.BUCH_AUSLEIHEN}/records`, { fields });
  }
  static async updateBuchAusleihenEntry(id: string, fields: Partial<BuchAusleihen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.BUCH_AUSLEIHEN}/records/${id}`, { fields });
  }
  static async deleteBuchAusleihenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.BUCH_AUSLEIHEN}/records/${id}`);
  }

}