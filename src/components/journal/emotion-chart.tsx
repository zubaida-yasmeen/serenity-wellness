'use client';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface EmotionChartProps {
  scores: {
    happy: number;
    calm: number;
    excited: number;
    sad: number;
    angry: number;
    fear: number;
    anxiety: number;
    burnout: number;
  };
}

export function EmotionChart({ scores }: EmotionChartProps) {
  const data = [
    { name: 'Happy', value: scores.happy, color: '#10b981' },
    { name: 'Calm', value: scores.calm, color: '#0ea5e9' },
    { name: 'Excited', value: scores.excited, color: '#f59e0b' },
    { name: 'Sad', value: scores.sad, color: '#6366f1' },
    { name: 'Angry', value: scores.angry, color: '#ef4444' },
    { name: 'Fear', value: scores.fear, color: '#8b5cf6' },
    { name: 'Anxiety', value: scores.anxiety, color: '#f43f5e' },
    { name: 'Burnout', value: scores.burnout, color: '#64748b' },
  ].sort((a, b) => b.value - a.value);

  const chartConfig = {
    value: {
      label: 'Intensity',
    },
  };

  return (
    <div className="h-[250px] w-full">
      <ChartContainer config={chartConfig} className="h-full w-full">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
        >
          <XAxis type="number" hide domain={[0, 100]} />
          <YAxis
            dataKey="name"
            type="category"
            tickLine={false}
            axisLine={false}
            fontSize={10}
            width={60}
            className="font-bold text-slate-500 uppercase"
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey="value"
            radius={[0, 4, 4, 0]}
            barSize={20}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  );
}
