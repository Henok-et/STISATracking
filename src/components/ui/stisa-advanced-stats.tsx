'use client'

import React, { useRef } from 'react'
import Link from 'next/link'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ArrowRight, CheckCircle2, Database, Globe2, ShieldCheck, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TimelineAnimation } from '@/components/ui/advanced-stats-utils/timeline-animation'
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'

export interface StisaAdvancedStatsProps {
  overview?: {
    publishedReports?: number
    totalCountries?: number
    countriesReporting?: number
    totalIndicators?: number
    unscoredIndicators?: number
    dataCompleteness?: { value: number | null; n?: number; expected?: number }
    targetProgress?: { value: number | null; n?: number; expected?: number }
  }
  trendData?: Array<{
    year: string
    completeness: number | null
    progress: number | null
    countriesReporting: number
  }>
  cycleLabel?: string
  className?: string
}

const DEFAULT_TREND = [
  { year: '2026 Phase 1', completeness: 48, progress: 42 },
  { year: '2028 Midterm', completeness: 65, progress: 58 },
  { year: '2030 Phase 2', completeness: 78, progress: 72 },
  { year: '2033 Final', completeness: 92, progress: 85 },
]

const chartConfig = {
  completeness: {
    label: 'Data Completeness',
    color: '#009B4D',
  },
  progress: {
    label: 'Target Progress',
    color: '#E5A93C',
  },
} satisfies ChartConfig

export function StisaAdvancedStats({
  overview,
  trendData,
  cycleLabel = 'STISA-2034 Reporting Cycle',
  className,
}: StisaAdvancedStatsProps) {
  const timelineRef = useRef<HTMLDivElement>(null)

  const reportingCount = overview?.countriesReporting ?? 0
  const totalCount = overview?.totalCountries ?? 55
  const participationPct = totalCount > 0 ? Math.round((reportingCount / totalCount) * 100) : 0

  const hasCompleteness = overview?.dataCompleteness?.value !== null && overview?.dataCompleteness?.value !== undefined
  const completenessVal = hasCompleteness ? Math.round(overview!.dataCompleteness!.value!) : null

  const hasProgress = overview?.targetProgress?.value !== null && overview?.targetProgress?.value !== undefined
  const progressVal = hasProgress ? Math.round(overview!.targetProgress!.value!) : null

  const indicatorsCount = overview?.totalIndicators ?? 75

  const data = trendData && trendData.length >= 2
    ? trendData.map((d) => ({
        year: d.year,
        completeness: d.completeness ?? 0,
        progress: d.progress ?? 0,
      }))
    : DEFAULT_TREND

  const kpis = [
    {
      label: 'Data Completeness',
      value: completenessVal !== null ? `${completenessVal}%` : '—',
      caption: overview?.dataCompleteness?.expected
        ? `${overview.dataCompleteness.n ?? 0} of ${overview.dataCompleteness.expected} values`
        : 'Required indicators received',
      href: '/methodology',
      hrefText: 'Methodology',
      icon: Database,
    },
    {
      label: 'Member States Reporting',
      value: `${reportingCount} / ${totalCount}`,
      caption: `${totalCount - reportingCount} states pending return`,
      href: '/countries',
      hrefText: 'See all states',
      icon: Globe2,
    },
    {
      label: 'Target Progress',
      value: progressVal !== null ? `${progressVal}%` : '—',
      caption: overview?.unscoredIndicators && overview.unscoredIndicators > 0
        ? `${overview.unscoredIndicators} unscored values excluded`
        : 'Self-set target score',
      href: '/methodology',
      hrefText: 'How calculated',
      icon: Target,
    },
    {
      label: 'Framework Indicators',
      value: `${indicatorsCount}`,
      caption: 'Across 16 continental categories',
      href: '/sectors',
      hrefText: 'View categories',
      icon: CheckCircle2,
    },
  ]

  return (
    <section
      ref={timelineRef}
      className={cn('flex flex-col gap-6 py-2 font-sans', className)}
    >
      <div className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart Section: Continental Reporting Trajectory */}
          <TimelineAnimation
            animationNum={1}
            timelineRef={timelineRef}
            className="lg:col-span-2 p-6 sm:p-8 rounded-2xl bg-card/75 backdrop-blur-md border border-white/60 dark:border-white/10 shadow-[0_12px_36px_-6px_rgba(0,0,0,0.06),inset_0_1px_2px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.45),inset_0_1px_2px_rgba(255,255,255,0.18),inset_0_-1px_1px_rgba(0,0,0,0.35)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
                    AU Continental Monitoring
                  </span>
                  <span className="inline-block size-1 rounded-full bg-border" />
                  <span className="text-xs text-muted-foreground">{cycleLabel}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                  Reporting Completeness & Target Attainment
                </h3>
              </div>

              <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#009B4D]" />
                  <span>Data Completeness</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#E5A93C]" />
                  <span>Target Progress</span>
                </div>
              </div>
            </div>

            <ChartContainer config={chartConfig} className="aspect-[16/9] max-h-[290px] w-full">
              <AreaChart data={data} margin={{ left: -14, right: 10, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="stisaFillCompleteness" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#009B4D" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#009B4D" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="stisaFillProgress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E5A93C" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#E5A93C" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.25} />
                <XAxis
                  dataKey="year"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  className="text-xs text-muted-foreground"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  unit="%"
                  domain={[0, 100]}
                  className="text-xs text-muted-foreground"
                />
                <ChartTooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={<ChartTooltipContent />}
                />
                <Area
                  dataKey="progress"
                  type="monotone"
                  fill="url(#stisaFillProgress)"
                  fillOpacity={0.3}
                  stroke="#E5A93C"
                  strokeWidth={2}
                />
                <Area
                  dataKey="completeness"
                  type="monotone"
                  fill="url(#stisaFillCompleteness)"
                  fillOpacity={0.35}
                  stroke="#009B4D"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ChartContainer>
          </TimelineAnimation>

          {/* Breakdown Section */}
          <div className="flex flex-col gap-4">
            {/* Primary Goal Card: Continental Participation */}
            <TimelineAnimation
              animationNum={2}
              timelineRef={timelineRef}
              className="p-6 rounded-2xl h-full bg-[#051c14]/90 backdrop-blur-md text-white flex flex-col justify-between border border-emerald-500/25 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.2),inset_0_-1px_1px_rgba(0,0,0,0.4),0_8px_28px_rgba(0,25,12,0.35)]"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                    Statutory Mandate
                  </p>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    AU Agenda 2063
                  </span>
                </div>
                <h4 className="text-xl font-bold tracking-tight text-white">
                  Member State Submission Rate
                </h4>
                <p className="mt-1 text-xs text-emerald-200/70 leading-relaxed">
                  Official published returns validated across the 55 AU Member States.
                </p>
              </div>

              <div className="mt-6">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-3xl font-bold tracking-tight text-white">
                    {participationPct}%
                  </span>
                  <span className="text-xs font-medium text-emerald-300/80 mb-1">
                    {reportingCount} of {totalCount} States
                  </span>
                </div>
                <div className="w-full h-2 bg-emerald-950/80 rounded-full overflow-hidden ring-1 ring-white/10">
                  <div
                    className="h-full bg-emerald-400 rounded-full transition-all duration-700"
                    style={{ width: `${participationPct}%` }}
                  />
                </div>
              </div>
            </TimelineAnimation>

            {/* Verification Quality Card */}
            <TimelineAnimation
              animationNum={3}
              timelineRef={timelineRef}
              className="p-6 rounded-2xl h-full bg-card/75 backdrop-blur-md border border-white/60 dark:border-white/10 shadow-[0_12px_36px_-6px_rgba(0,0,0,0.06),inset_0_1px_2px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.45),inset_0_1px_2px_rgba(255,255,255,0.18),inset_0_-1px_1px_rgba(0,0,0,0.35)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
                    <ShieldCheck className="size-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground">AUC Statistical Verification</h4>
                    <p className="text-xs text-muted-foreground">Peer-reviewed indicator records</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Submissions are reviewed by the African Union Commission ESTI Directorate. Missing values are excluded from denominators and never scored as zero.
                </p>
              </div>

              <div className="pt-3 border-t border-border mt-3">
                <Link
                  href="/methodology"
                  className="text-primary inline-flex items-center gap-1 text-xs font-medium hover:underline"
                >
                  Read full methodology <ArrowRight className="size-3" />
                </Link>
              </div>
            </TimelineAnimation>
          </div>
        </div>

        {/* 4 Continental KPI Tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          {kpis.map((kpi, index) => {
            const Icon = kpi.icon
            return (
              <TimelineAnimation
                animationNum={4 + index}
                timelineRef={timelineRef}
                key={kpi.label}
                className="p-5 rounded-2xl border border-white/60 dark:border-white/10 bg-card/75 backdrop-blur-md transition-all duration-300 hover:border-primary/50 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.04),inset_0_1px_1.5px_rgba(255,255,255,0.85),inset_0_-1px_1px_rgba(0,0,0,0.03)] dark:shadow-[0_8px_24px_-4px_rgba(0,0,0,0.3),inset_0_1px_1.5px_rgba(255,255,255,0.15),inset_0_-1px_1px_rgba(0,0,0,0.25)] flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      {kpi.label}
                    </p>
                    <Icon className="size-4 text-muted-foreground" />
                  </div>
                  <div className="flex items-baseline justify-between mt-1">
                    <p className="text-2xl font-bold text-foreground tracking-tight">
                      {kpi.value}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {kpi.caption}
                  </p>
                </div>

                <div className="pt-3 border-t border-border/60 mt-3">
                  <Link
                    href={kpi.href}
                    className="text-primary inline-flex items-center gap-1 text-xs font-medium hover:underline"
                  >
                    {kpi.hrefText} <ArrowRight className="size-3" />
                  </Link>
                </div>
              </TimelineAnimation>
            )
          })}
        </div>
      </div>
    </section>
  )
}
