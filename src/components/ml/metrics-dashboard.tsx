'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

const performanceData = [
  { metric: 'Accuracy', value: 89.4 },
  { metric: 'Precision', value: 87.2 },
  { metric: 'Recall', value: 85.8 },
  { metric: 'F1 Score', value: 86.5 },
];

const confusionMatrix = [
  [45, 5],
  [8, 42]
];

export function MLMetricsDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {performanceData.map((item) => (
          <div key={item.metric} className="bg-white p-4 rounded-2xl border border-slate-100 text-center shadow-sm">
            <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">{item.metric}</p>
            <p className="text-xl font-bold text-sky-600">{item.value}%</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm rounded-3xl">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400">Model Performance (Val Set)</CardTitle>
          </CardHeader>
          <CardContent className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="metric" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {performanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#0ea5e9' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-3xl">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400">Confusion Matrix</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                <p className="text-[10px] font-bold text-emerald-600">TP: {confusionMatrix[0][0]}</p>
              </div>
              <div className="bg-rose-50 p-4 rounded-xl border border-rose-100">
                <p className="text-[10px] font-bold text-rose-600">FP: {confusionMatrix[0][1]}</p>
              </div>
              <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                <p className="text-[10px] font-bold text-amber-600">FN: {confusionMatrix[1][0]}</p>
              </div>
              <div className="bg-sky-50 p-4 rounded-xl border border-sky-100">
                <p className="text-[10px] font-bold text-sky-600">TN: {confusionMatrix[1][1]}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
