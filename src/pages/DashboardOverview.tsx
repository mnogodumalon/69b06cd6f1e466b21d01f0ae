import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichAusleihvorgaenge } from '@/lib/enrich';
import type { EnrichedAusleihvorgaenge } from '@/types/enriched';
import type { Buecher, Ausleiher } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, BookOpen, Users, Clock, CheckCircle2, Plus, Pencil, Trash2, BookMarked, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState, useMemo, useCallback } from 'react';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AusleihvorgaengeDialog } from '@/components/dialogs/AusleihvorgaengeDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';

type LoanStatus = 'aktiv' | 'ueberfaellig' | 'zurueckgegeben' | 'alle';

export default function DashboardOverview() {
  const {
    buecher, ausleiher, ausleihvorgaenge,
    buecherMap, ausleiherMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const [activeFilter, setActiveFilter] = useState<LoanStatus>('aktiv');
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<EnrichedAusleihvorgaenge | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string>('alle');

  const enriched = useMemo(
    () => enrichAusleihvorgaenge(ausleihvorgaenge, { ausleiherMap, buecherMap }),
    [ausleihvorgaenge, ausleiherMap, buecherMap]
  );

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const stats = useMemo(() => {
    const total = buecher.length;
    const verfuegbar = buecher.filter(b => b.fields.verfuegbarkeit?.key === 'verfuegbar').length;
    const aktiv = enriched.filter(e => e.fields.status?.key === 'aktiv').length;
    const ueberfaellig = enriched.filter(e => {
      const soll = e.fields.rueckgabedatum_soll;
      const status = e.fields.status?.key;
      return status === 'aktiv' && soll && soll < today;
    }).length;
    return { total, verfuegbar, aktiv, ueberfaellig };
  }, [buecher, enriched, today]);

  const genres = useMemo(() => {
    const g = new Set<string>();
    buecher.forEach(b => { if (b.fields.genre?.key) g.add(b.fields.genre.key); });
    return Array.from(g);
  }, [buecher]);

  const filteredLoans = useMemo(() => {
    let list = enriched;
    if (activeFilter === 'ueberfaellig') {
      list = list.filter(e => {
        const soll = e.fields.rueckgabedatum_soll;
        return e.fields.status?.key === 'aktiv' && soll && soll < today;
      });
    } else if (activeFilter !== 'alle') {
      list = list.filter(e => e.fields.status?.key === activeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(e =>
        e.ausleiherName.toLowerCase().includes(q) ||
        e.buchName.toLowerCase().includes(q) ||
        (e.fields.status?.label ?? '').toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => {
      const da = a.fields.ausleihdatum ?? '';
      const db = b.fields.ausleihdatum ?? '';
      return db.localeCompare(da);
    });
  }, [enriched, activeFilter, searchQuery, today]);

  const filteredBooks = useMemo(() => {
    let list = buecher;
    if (selectedGenre !== 'alle') {
      list = list.filter(b => b.fields.genre?.key === selectedGenre);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(b =>
        (b.fields.titel ?? '').toLowerCase().includes(q) ||
        (b.fields.autor ?? '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [buecher, selectedGenre, searchQuery]);

  const handleCreateLoan = useCallback(async (fields: any) => {
    await LivingAppsService.createAusleihvorgaengeEntry(fields);
    fetchAll();
  }, [fetchAll]);

  const handleUpdateLoan = useCallback(async (fields: any) => {
    if (!editRecord) return;
    await LivingAppsService.updateAusleihvorgaengeEntry(editRecord.record_id, fields);
    fetchAll();
  }, [editRecord, fetchAll]);

  const handleDeleteLoan = useCallback(async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteAusleihvorgaengeEntry(deleteTarget);
    setDeleteTarget(null);
    fetchAll();
  }, [deleteTarget, fetchAll]);

  const openEdit = useCallback((loan: EnrichedAusleihvorgaenge) => {
    setEditRecord(loan);
    setDialogOpen(true);
  }, []);

  const openCreate = useCallback(() => {
    setEditRecord(null);
    setDialogOpen(true);
  }, []);

  const getStatusBadge = (loan: EnrichedAusleihvorgaenge) => {
    const key = loan.fields.status?.key;
    const soll = loan.fields.rueckgabedatum_soll;
    const isOverdue = key === 'aktiv' && soll && soll < today;
    if (isOverdue) return <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Überfällig</Badge>;
    if (key === 'aktiv') return <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">Aktiv</Badge>;
    if (key === 'zurueckgegeben') return <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">Zurückgegeben</Badge>;
    return <Badge variant="outline" className="text-xs">{loan.fields.status?.label ?? '—'}</Badge>;
  };

  const getBookBadge = (book: Buecher) => {
    const key = book.fields.verfuegbarkeit?.key;
    if (key === 'verfuegbar') return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">Verfügbar</Badge>;
    if (key === 'ausgeliehen') return <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">Ausgeliehen</Badge>;
    return <Badge className="bg-slate-100 text-slate-600 border-slate-200 text-xs">{book.fields.verfuegbarkeit?.label ?? 'Unbekannt'}</Badge>;
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-700 text-foreground tracking-tight">Buchverleih</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Bücher und Ausleihen im Überblick</p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-2 self-start sm:self-auto">
          <Plus size={15} />
          Neue Ausleihe
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Bücher gesamt"
          value={String(stats.total)}
          description="im Bestand"
          icon={<BookOpen size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Verfügbar"
          value={String(stats.verfuegbar)}
          description="ausleihbar"
          icon={<CheckCircle2 size={18} className="text-emerald-500" />}
        />
        <StatCard
          title="Aktive Ausleihen"
          value={String(stats.aktiv)}
          description="aktuell ausgeliehen"
          icon={<BookMarked size={18} className="text-blue-500" />}
        />
        <StatCard
          title="Überfällig"
          value={String(stats.ueberfaellig)}
          description="Rückgabe ausstehend"
          icon={<AlertTriangle size={18} className="text-red-500" />}
        />
      </div>

      {/* Main Content: Two-panel layout */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Left: Loans Panel (3/5) */}
        <div className="xl:col-span-3 space-y-4">
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            {/* Loans header with filters */}
            <div className="px-5 pt-5 pb-4 border-b border-border space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-600 text-base text-foreground">Ausleihvorgänge</h2>
                <span className="text-xs text-muted-foreground">{filteredLoans.length} Einträge</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['aktiv', 'ueberfaellig', 'zurueckgegeben', 'alle'] as LoanStatus[]).map(f => (
                  <button
                    key={f}
                    onClick={() => setActiveFilter(f)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      activeFilter === f
                        ? f === 'ueberfaellig'
                          ? 'bg-red-100 text-red-700'
                          : f === 'zurueckgegeben'
                          ? 'bg-green-100 text-green-700'
                          : f === 'aktiv'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {f === 'aktiv' ? 'Aktiv' : f === 'ueberfaellig' ? 'Überfällig' : f === 'zurueckgegeben' ? 'Zurückgegeben' : 'Alle'}
                    {f === 'ueberfaellig' && stats.ueberfaellig > 0 && (
                      <span className="ml-1 bg-red-600 text-white rounded-full px-1.5 text-[10px]">{stats.ueberfaellig}</span>
                    )}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Suche nach Ausleiher oder Buch..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            {/* Loans list */}
            <div className="divide-y divide-border">
              {filteredLoans.length === 0 ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  <BookOpen size={32} className="mx-auto mb-3 opacity-30" />
                  Keine Ausleihvorgänge gefunden
                </div>
              ) : (
                filteredLoans.map(loan => {
                  const bookId = extractRecordId(loan.fields.buch);
                  const book = bookId ? buecherMap.get(bookId) : undefined;
                  const isOverdue = loan.fields.status?.key === 'aktiv' && loan.fields.rueckgabedatum_soll && loan.fields.rueckgabedatum_soll < today;
                  return (
                    <div
                      key={loan.record_id}
                      className={`px-5 py-4 hover:bg-muted/40 transition-colors group ${isOverdue ? 'border-l-4 border-l-red-400' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isOverdue ? 'bg-red-100' : 'bg-primary/10'}`}>
                          <BookOpen size={16} className={isOverdue ? 'text-red-600' : 'text-primary'} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-500 text-sm text-foreground truncate">
                                {book?.fields.titel ?? loan.buchName ?? '—'}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {book?.fields.autor ?? ''}{book?.fields.autor && loan.ausleiherName ? ' · ' : ''}{loan.ausleiherName}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {getStatusBadge(loan)}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span>Ausgeliehen: {formatDate(loan.fields.ausleihdatum)}</span>
                            <span>Rückgabe: {formatDate(loan.fields.rueckgabedatum_soll)}</span>
                            {loan.fields.rueckgabedatum_ist && (
                              <span className="text-emerald-600">Zurück: {formatDate(loan.fields.rueckgabedatum_ist)}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            onClick={() => openEdit(loan)}
                            className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(loan.record_id)}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right: Books Panel (2/5) */}
        <div className="xl:col-span-2 space-y-4">
          {/* Book inventory */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="px-5 pt-5 pb-4 border-b border-border space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-600 text-base text-foreground">Buchbestand</h2>
                <span className="text-xs text-muted-foreground">{filteredBooks.length} Bücher</span>
              </div>
              {genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setSelectedGenre('alle')}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${selectedGenre === 'alle' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                  >
                    Alle
                  </button>
                  {genres.map(g => {
                    const book = buecher.find(b => b.fields.genre?.key === g);
                    return (
                      <button
                        key={g}
                        onClick={() => setSelectedGenre(g)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${selectedGenre === g ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                      >
                        {book?.fields.genre?.label ?? g}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="divide-y divide-border max-h-[420px] overflow-y-auto">
              {filteredBooks.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  <BookOpen size={28} className="mx-auto mb-2 opacity-30" />
                  Keine Bücher gefunden
                </div>
              ) : (
                filteredBooks.map(book => (
                  <div key={book.record_id} className="px-5 py-3 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                        <BookOpen size={14} className="text-indigo-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-500 text-foreground truncate">{book.fields.titel ?? '—'}</p>
                        <p className="text-xs text-muted-foreground truncate">{book.fields.autor ?? ''}{book.fields.erscheinungsjahr ? ` · ${book.fields.erscheinungsjahr}` : ''}</p>
                      </div>
                      <div className="shrink-0">{getBookBadge(book)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Members quick view */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="px-5 pt-4 pb-3 border-b border-border">
              <div className="flex items-center justify-between">
                <h2 className="font-600 text-sm text-foreground">Ausleiher</h2>
                <span className="text-xs text-muted-foreground">{ausleiher.length} Mitglieder</span>
              </div>
            </div>
            <div className="divide-y divide-border max-h-[200px] overflow-y-auto">
              {ausleiher.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  <Users size={24} className="mx-auto mb-2 opacity-30" />
                  Keine Ausleiher
                </div>
              ) : (
                ausleiher.slice(0, 8).map(a => {
                  const loanCount = enriched.filter(e => {
                    const id = extractRecordId(e.fields.ausleiher);
                    return id === a.record_id && e.fields.status?.key === 'aktiv';
                  }).length;
                  return (
                    <div key={a.record_id} className="px-5 py-2.5 flex items-center gap-3 hover:bg-muted/40 transition-colors">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-600 text-primary">
                        {(a.fields.vorname?.[0] ?? '') + (a.fields.nachname?.[0] ?? '')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate">{a.fields.vorname} {a.fields.nachname}</p>
                        {a.fields.mitgliedsnummer && <p className="text-xs text-muted-foreground">Nr. {a.fields.mitgliedsnummer}</p>}
                      </div>
                      {loanCount > 0 && (
                        <span className="text-xs bg-blue-100 text-blue-700 rounded-full px-2 py-0.5">{loanCount} aktiv</span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <AusleihvorgaengeDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={editRecord ? handleUpdateLoan : handleCreateLoan}
        defaultValues={editRecord ? {
          ...editRecord.fields,
          ausleiher: editRecord.fields.ausleiher ?? undefined,
          buch: editRecord.fields.buch ?? undefined,
        } : undefined}
        ausleiherList={ausleiher}
        buecherList={buecher}
        enablePhotoScan={AI_PHOTO_SCAN['Ausleihvorgaenge']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Ausleihe löschen"
        description="Möchten Sie diesen Ausleihvorgang wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden."
        onConfirm={handleDeleteLoan}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <Skeleton className="xl:col-span-3 h-96 rounded-2xl" />
        <div className="xl:col-span-2 space-y-4">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry} className="gap-2">
        <RefreshCw size={14} />
        Erneut versuchen
      </Button>
    </div>
  );
}
