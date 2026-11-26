'use client'

import * as React from 'react'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'

const chartData = [
  { month: 'Jan', current: 186, benchmark: 120 },
  { month: 'Feb', current: 305, benchmark: 200 },
  { month: 'Mar', current: 237, benchmark: 190 },
  { month: 'Apr', current: 273, benchmark: 230 },
  { month: 'May', current: 209, benchmark: 210 },
  { month: 'Jun', current: 314, benchmark: 260 },
  { month: 'Jul', current: 382, benchmark: 300 },
  { month: 'Aug', current: 345, benchmark: 290 },
  { month: 'Sep', current: 410, benchmark: 350 },
  { month: 'Oct', current: 460, benchmark: 380 },
  { month: 'Nov', current: 512, benchmark: 420 },
  { month: 'Dec', current: 580, benchmark: 460 },
]

const chartConfig = {
  current: {
    label: 'Progress',
    color: '#009B4D',
  },
  benchmark: {
    label: 'Benchmark',
    color: '#E5A93C',
  },
} satisfies ChartConfig

export function ClippedAreaChart() {
  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1">
            Performance Overview
          </p>
          <h3 className="text-xl font-bold tracking-tight text-foreground">
            Progress Trajectory & Benchmark
          </h3>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#009B4D]" />
            <span>Progress</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#E5A93C]" />
            <span>Benchmark</span>
          </div>
        </div>
      </div>

      <ChartContainer config={chartConfig} className="aspect-[16/9] max-h-[300px] w-full">
        <AreaChart data={chartData} margin={{ left: -16, right: 10, top: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="fillCurrent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#009B4D" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#009B4D" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="fillBenchmark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E5A93C" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#E5A93C" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.3} />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            className="text-xs text-muted-foreground"
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            className="text-xs text-muted-foreground"
          />
          <ChartTooltip cursor={{ strokeDasharray: '3 3' }} content={<ChartTooltipContent />} />
          <Area
            dataKey="benchmark"
            type="monotone"
            fill="url(#fillBenchmark)"
            fillOpacity={0.4}
            stroke="#E5A93C"
            strokeWidth={2}
          />
          <Area
            dataKey="current"
            type="monotone"
            fill="url(#fillCurrent)"
            fillOpacity={0.4}
            stroke="#009B4D"
            strokeWidth={2.5}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}

