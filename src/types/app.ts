// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Buecher {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    autor?: string;
    isbn?: string;
    erscheinungsjahr?: number;
    genre?: LookupValue;
    verfuegbarkeit?: LookupValue;
    titel?: string;
  };
}

export interface Ausleiher {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    mitgliedsnummer?: string;
    email?: string;
    telefon?: string;
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
  };
}

export interface Ausleihvorgaenge {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    ausleiher?: string; // applookup -> URL zu 'Ausleiher' Record
    ausleihdatum?: string; // Format: YYYY-MM-DD oder ISO String
    rueckgabedatum_soll?: string; // Format: YYYY-MM-DD oder ISO String
    rueckgabedatum_ist?: string; // Format: YYYY-MM-DD oder ISO String
    status?: LookupValue;
    buch?: string; // applookup -> URL zu 'Buecher' Record
  };
}

export interface BuchAusleihen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    ausleiher_auswahl?: string; // applookup -> URL zu 'Ausleiher' Record
    ausleihdatum_neu?: string; // Format: YYYY-MM-DD oder ISO String
    rueckgabedatum_neu?: string; // Format: YYYY-MM-DD oder ISO String
    buch_auswahl?: string; // applookup -> URL zu 'Buecher' Record
  };
}

export const APP_IDS = {
  BUECHER: '69b06caa751a2c65818aa813',
  AUSLEIHER: '69b06cb259782e6d4732d8f8',
  AUSLEIHVORGAENGE: '69b06cb3df360f24e9e4581f',
  BUCH_AUSLEIHEN: '69b06cb481c7a312d35646c8',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  buecher: {
    genre: [{ key: "krimi", label: "Krimi" }, { key: "thriller", label: "Thriller" }, { key: "fantasy", label: "Fantasy" }, { key: "science_fiction", label: "Science-Fiction" }, { key: "sachbuch", label: "Sachbuch" }, { key: "biografie", label: "Biografie" }, { key: "ratgeber", label: "Ratgeber" }, { key: "kinderbuch", label: "Kinderbuch" }, { key: "jugendbuch", label: "Jugendbuch" }, { key: "sonstiges", label: "Sonstiges" }, { key: "belletristik", label: "Belletristik" }],
    verfuegbarkeit: [{ key: "verfuegbar", label: "Verfügbar" }, { key: "ausgeliehen", label: "Ausgeliehen" }, { key: "nicht_verfuegbar", label: "Nicht verfügbar" }],
  },
  ausleihvorgaenge: {
    status: [{ key: "aktiv", label: "Aktiv" }, { key: "zurueckgegeben", label: "Zurückgegeben" }, { key: "ueberfaellig", label: "Überfällig" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'buecher': {
    'autor': 'string/text',
    'isbn': 'string/text',
    'erscheinungsjahr': 'number',
    'genre': 'lookup/select',
    'verfuegbarkeit': 'lookup/radio',
    'titel': 'string/text',
  },
  'ausleiher': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'mitgliedsnummer': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'postleitzahl': 'string/text',
    'stadt': 'string/text',
  },
  'ausleihvorgaenge': {
    'ausleiher': 'applookup/select',
    'ausleihdatum': 'date/date',
    'rueckgabedatum_soll': 'date/date',
    'rueckgabedatum_ist': 'date/date',
    'status': 'lookup/radio',
    'buch': 'applookup/select',
  },
  'buch_ausleihen': {
    'ausleiher_auswahl': 'applookup/select',
    'ausleihdatum_neu': 'date/date',
    'rueckgabedatum_neu': 'date/date',
    'buch_auswahl': 'applookup/select',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateBuecher = StripLookup<Buecher['fields']>;
export type CreateAusleiher = StripLookup<Ausleiher['fields']>;
export type CreateAusleihvorgaenge = StripLookup<Ausleihvorgaenge['fields']>;
export type CreateBuchAusleihen = StripLookup<BuchAusleihen['fields']>;