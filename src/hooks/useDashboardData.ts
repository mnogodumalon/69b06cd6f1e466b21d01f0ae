import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Buecher, Ausleiher, Ausleihvorgaenge, BuchAusleihen } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [buecher, setBuecher] = useState<Buecher[]>([]);
  const [ausleiher, setAusleiher] = useState<Ausleiher[]>([]);
  const [ausleihvorgaenge, setAusleihvorgaenge] = useState<Ausleihvorgaenge[]>([]);
  const [buchAusleihen, setBuchAusleihen] = useState<BuchAusleihen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [buecherData, ausleiherData, ausleihvorgaengeData, buchAusleihenData] = await Promise.all([
        LivingAppsService.getBuecher(),
        LivingAppsService.getAusleiher(),
        LivingAppsService.getAusleihvorgaenge(),
        LivingAppsService.getBuchAusleihen(),
      ]);
      setBuecher(buecherData);
      setAusleiher(ausleiherData);
      setAusleihvorgaenge(ausleihvorgaengeData);
      setBuchAusleihen(buchAusleihenData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const buecherMap = useMemo(() => {
    const m = new Map<string, Buecher>();
    buecher.forEach(r => m.set(r.record_id, r));
    return m;
  }, [buecher]);

  const ausleiherMap = useMemo(() => {
    const m = new Map<string, Ausleiher>();
    ausleiher.forEach(r => m.set(r.record_id, r));
    return m;
  }, [ausleiher]);

  return { buecher, setBuecher, ausleiher, setAusleiher, ausleihvorgaenge, setAusleihvorgaenge, buchAusleihen, setBuchAusleihen, loading, error, fetchAll, buecherMap, ausleiherMap };
}