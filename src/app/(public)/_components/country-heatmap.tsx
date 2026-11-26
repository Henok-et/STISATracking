'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowRight, CheckCircle2, ChevronRight, Database, ExternalLink, Globe2, Layers, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { Heatmap } from '@/lib/analytics/queries';

const REGION_LABELS: Record<string, string> = {
  NORTH: 'Northern',
  WEST: 'Western',
  CENTRAL: 'Central',
  EAST: 'Eastern',
  SOUTH: 'Southern',
};

function shade(pct: number): string {
  if (pct >= 90) return 'bg-[#009B4D] text-white hover:brightness-110';
  if (pct >= 70) return 'bg-[#009B4D]/80 text-white hover:brightness-110';
  if (pct >= 50) return 'bg-[#009B4D]/60 text-white hover:brightness-110';
  if (pct >= 25) return 'bg-[#009B4D]/35 text-foreground hover:brightness-110';
  return 'bg-[#009B4D]/15 text-foreground hover:brightness-110';
}

interface InspectedCell {
  country: { iso2: string; name: string; regionCode: string };
  sector: { code: string; name: string; indicatorCount: number };
  pct: number | null;
  reported: number;
  expected: number;
}

export function CountryHeatmap({ heatmap }: { heatmap: Heatmap }) {
  const t = useTranslations('dashboard.heatmap');
  const tTable = useTranslations('table');
  const [region, setRegion] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [inspected, setInspected] = useState<InspectedCell | null>(null);

  const cellIndex = useMemo(() => {
    const map = new Map<string, { pct: number | null; reported: number; expected: number }>();
    for (const c of heatmap.cells) {
      map.set(`${c.countryIso2}::${c.sectorCode}`, {
        pct: c.completenessPct,
        reported: c.reported,
        expected: c.expected,
      });
    }
    return map;
  }, [heatmap.cells]);

  const filteredCountries = useMemo(() => {
    return heatmap.countries.filter((c) => {
      const matchRegion = region === 'ALL' || c.regionCode === region;
      const matchSearch =
        !search.trim() ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.iso2.toLowerCase().includes(search.toLowerCase());
      return matchRegion && matchSearch;
    });
  }, [heatmap.countries, region, search]);

  const regions = ['ALL', ...Object.keys(REGION_LABELS)];

  return (
    <div className="space-y-4">
      {/* Search and Regional Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {regions.map((r) => (
            <Button
              key={r}
              size="sm"
              variant={region === r ? 'default' : 'outline'}
              className="h-8 text-xs font-medium"
              onClick={() => setRegion(r)}
            >
              {r === 'ALL' ? t('allRegions') : REGION_LABELS[r]}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder="Search Member State..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs bg-card"
          />
        </div>
      </div>

      {/* Heatmap Matrix with Sticky Country Column */}
      <div className="rounded-2xl border border-white/60 dark:border-white/10 bg-card/75 backdrop-blur-md shadow-[0_12px_36px_-6px_rgba(0,0,0,0.05),inset_0_1px_2px_rgba(255,255,255,0.9),inset_0_-1px_1px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.4),inset_0_1px_2px_rgba(255,255,255,0.16),inset_0_-1px_1px_rgba(0,0,0,0.3)] overflow-hidden">
        <div className="scroll-x max-h-[600px] overflow-y-auto">
          <table className="w-max border-separate border-spacing-0.5 text-xs">
            <caption className="sr-only">
              Reporting completeness by Member State and sector, as a percentage of that sector&apos;s
              indicators.
            </caption>
            <thead className="sticky top-0 z-20 bg-muted/90 backdrop-blur-sm shadow-xs">
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-30 bg-muted/95 px-3 py-2 text-left font-semibold text-foreground border-r border-border"
                >
                  <div className="flex items-center gap-1.5">
                    <Globe2 className="size-3.5 text-primary" />
                    <span>{tTable('memberState')}</span>
                    <span className="text-[10px] text-muted-foreground font-normal">
                      ({filteredCountries.length})
                    </span>
                  </div>
                </th>
                {heatmap.sectors.map((s) => (
                  <th
                    key={s.code}
                    scope="col"
                    className="px-1.5 py-2 text-center font-mono font-medium text-muted-foreground hover:text-foreground"
                    title={`${s.name} (${s.indicatorCount} indicators)`}
                  >
                    <span className="text-[11px] block">{s.code}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredCountries.length === 0 ? (
                <tr>
                  <td colSpan={heatmap.sectors.length + 1} className="p-8 text-center text-muted-foreground">
                    No Member States match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredCountries.map((c) => (
                  <tr key={c.iso2} className="hover:bg-muted/30 transition-colors">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-card px-3 py-1.5 text-left font-medium whitespace-nowrap border-r border-border shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={`/countries/${c.iso2}`}
                          className="hover:text-primary hover:underline font-medium text-foreground text-xs"
                        >
                          {c.name}
                        </Link>
                        <span className="text-[9px] font-mono text-muted-foreground uppercase px-1 py-0.2 bg-muted rounded">
                          {c.regionCode}
                        </span>
                      </div>
                    </th>
                    {heatmap.sectors.map((s) => {
                      const cell = cellIndex.get(`${c.iso2}::${s.code}`);
                      const value = cell?.pct ?? null;
                      const title =
                        value === null
                          ? `${c.name} · ${s.name}: Not reported. Click to inspect.`
                          : `${c.name} · ${s.name}: ${cell!.reported}/${cell!.expected} indicators (${value.toFixed(0)}%). Click to inspect.`;

                      return (
                        <td key={s.code} className="p-0">
                          <button
                            type="button"
                            title={title}
                            aria-label={title}
                            onClick={() =>
                              setInspected({
                                country: c,
                                sector: s,
                                pct: value,
                                reported: cell?.reported ?? 0,
                                expected: cell?.expected ?? s.indicatorCount,
                              })
                            }
                            className={cn(
                              'grid size-7 sm:size-8 place-items-center rounded-[3px] text-[0.62rem] font-semibold tnum transition-all cursor-pointer select-none',
                              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:z-10',
                              value === null
                                ? 'bg-muted/40 text-muted-foreground/60 border border-dashed border-border hover:bg-muted hover:border-primary/40'
                                : shade(value),
                            )}
                          >
                            {value === null ? '·' : Math.round(value)}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend & Instructions */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground pt-1">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="border-border bg-muted/60 inline-block size-3 rounded-sm border border-dashed" />
            {t('notReported')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="bg-[#009B4D]/25 inline-block size-3 rounded-sm" />
            {t('lowCoverage')} (&lt;50%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="bg-[#009B4D]/70 inline-block size-3 rounded-sm" />
            50–89%
          </span>
          <span className="flex items-center gap-1.5">
            <span className="bg-[#009B4D] inline-block size-3 rounded-sm" />
            {t('complete')} (&ge;90%)
          </span>
        </div>
        <p className="text-xs text-muted-foreground italic">
          Click any cell to inspect indicator details and reporting breakdown.
        </p>
      </div>

      {/* Interactive Sheet Inspector */}
      <Sheet open={!!inspected} onOpenChange={(open) => !open && setInspected(null)}>
        {inspected && (
          <SheetContent side="right" className="w-full sm:max-w-md p-6 flex flex-col justify-between">
            <div>
              <SheetHeader className="pb-4 border-b border-border">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="font-mono text-xs">
                    {inspected.country.iso2}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {REGION_LABELS[inspected.country.regionCode] ?? inspected.country.regionCode} Region
                  </span>
                </div>
                <SheetTitle className="text-xl font-bold tracking-tight text-foreground">
                  {inspected.country.name}
                </SheetTitle>
                <SheetDescription className="text-xs">
                  Continental Framework Reporting Coverage
                </SheetDescription>
              </SheetHeader>

              {/* Category Details Card */}
              <div className="mt-6 space-y-5">
                <div className="p-4 rounded-xl bg-muted/50 border border-border">
                  <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider mb-1">
                    <Layers className="size-3.5" />
                    <span>Sector {inspected.sector.code}</span>
                  </div>
                  <h4 className="text-base font-semibold text-foreground">
                    {inspected.sector.name}
                  </h4>
                </div>

                {/* Metric Summary */}
                <div className="p-4 rounded-xl bg-card border border-border shadow-xs space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Data Completeness</span>
                    <span className="font-bold text-foreground">
                      {inspected.pct !== null ? `${Math.round(inspected.pct)}%` : 'Not Reported'}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${inspected.pct ?? 0}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    <span>
                      {inspected.reported} of {inspected.expected} required indicators reported
                    </span>
                    <span className="font-medium text-foreground">
                      {inspected.sector.indicatorCount} in scope
                    </span>
                  </div>
                </div>

                {/* Institutional Note */}
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-xs text-muted-foreground space-y-2">
                  <div className="flex items-center gap-2 font-medium text-primary">
                    <CheckCircle2 className="size-4" />
                    <span>African Union Validation Status</span>
                  </div>
                  <p className="leading-relaxed">
                    {inspected.pct !== null
                      ? 'Indicator returns for this sector have been formally reviewed and published by the AUC Secretariat.'
                      : 'No official return has been published by this Member State for this sector in the current cycle.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 border-t border-border space-y-2.5">
              <Link
                href={`/countries/${inspected.country.iso2}`}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
              >
                <span>View Full {inspected.country.name} Profile</span>
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href={`/sectors/${inspected.sector.code}`}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
              >
                <span>Browse Sector Indicators</span>
                <ExternalLink className="size-3.5" />
              </Link>
            </div>
          </SheetContent>
        )}
      </Sheet>
    </div>
  );
}
