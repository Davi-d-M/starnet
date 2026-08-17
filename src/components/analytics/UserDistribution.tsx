"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"]

export function UserDistribution({ data }: { data: any[] }) {
  const chartConfig = {
    value: {
      label: "Users",
    },
    HOTSPOT: {
      label: "Hotspot",
      color: "#3b82f6",
    },
    PPPOE: {
      label: "PPPoE",
      color: "#10b981",
    },
  }

  return (
    <ChartContainer config={chartConfig} className="h-[300px] w-full">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          paddingAngle={5}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
        <Legend verticalAlign="bottom" height={36}/>
      </PieChart>
    </ChartContainer>
  )
}
