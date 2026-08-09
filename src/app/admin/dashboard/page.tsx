
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, 
  TrendingUp, 
  Activity, 
  Brain,
  ShieldCheck,
  Zap,
  BarChart3,
  Search
} from 'lucide-react';
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from '@/components/ui/chart';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  Cell,
  PieChart,
  Pie,
  ResponsiveContainer
} from 'recharts';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const moodData = [
  { name: 'Great', value: 45, color: '#10b981' },
  { name: 'Good', value: 30, color: '#0ea5e9' },
  { name: 'Neutral', value: 15, color: '#f59e0b' },
  { name: 'Bad', value: 10, color: '#f43f5e' },
];

const growthData = [
  { month: 'Jan', users: 120 },
  { month: 'Feb', users: 210 },
  { month: 'Mar', users: 340 },
  { month: 'Apr', users: 480 },
  { month: 'May', users: 620 },
  { month: 'Jun', users: 850 },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">Global Admin Portal</h1>
          <p className="text-slate-500 font-medium">System-wide behavioral analytics and user monitoring.</p>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-emerald-50 rounded-full border border-emerald-100 text-emerald-600 text-[10px] font-black tracking-widest uppercase flex items-center gap-2 shadow-sm">
            <ShieldCheck className="w-3 h-3" />
            Core Analytics Active
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Users" value="12,482" change="+12.5%" icon={Users} trend="up" />
        <StatsCard title="Daily Active" value="2,841" change="+8.2%" icon={Activity} trend="up" />
        <StatsCard title="Avg Stress" value="4.2/10" change="-3.1%" icon={Zap} trend="down" />
        <StatsCard title="Model Precision" value="91.4%" change="+1.2%" icon={Brain} trend="up" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 shadow-sm border-slate-200 rounded-[2rem] bg-white">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-sky-500" />
              User Growth Trajectory
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
             <ChartContainer config={{ users: { label: "Users", color: "#0ea5e9" } }} className="w-full h-full">
                <BarChart data={growthData}>
                  <XAxis 
                    dataKey="month" 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="users" 
                    radius={[8, 8, 0, 0]} 
                  >
                    {growthData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 5 ? "#0ea5e9" : "#f1f5f9"} />
                    ))}
                  </Bar>
                </BarChart>
             </ChartContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-200 rounded-[2rem] bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-500" />
              Global Mood Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={moodData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {moodData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 pt-4">
               {moodData.map(mood => (
                 <div key={mood.name} className="flex items-center gap-2 text-[10px] font-bold uppercase text-slate-500">
                   <div className="w-2 h-2 rounded-full" style={{ backgroundColor: mood.color }} />
                   {mood.name} ({mood.value}%)
                 </div>
               ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm border-slate-200 rounded-[2rem] bg-white">
        <CardHeader className="border-b border-slate-50 flex flex-row items-center justify-between py-6 px-8">
           <CardTitle className="text-lg font-bold">Recent Risk Alerts</CardTitle>
           <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input placeholder="Filter anonymous IDs..." className="pl-10 h-10 bg-slate-50 border-slate-100 rounded-xl italic" />
           </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-50">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between p-6 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-500">
                     #A{i}2
                   </div>
                   <div>
                      <p className="text-sm font-bold text-slate-800">Inference ID: SER-{i}9283</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Model confidence: 94.{i}% • 2h ago</p>
                   </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge className={i % 3 === 0 ? "bg-rose-500" : i % 2 === 0 ? "bg-amber-500" : "bg-emerald-500"}>
                    {i % 3 === 0 ? "High Risk" : i % 2 === 0 ? "Moderate" : "Low Risk"}
                  </Badge>
                  <button className="text-[10px] font-black uppercase text-sky-500 hover:underline">View SHAP</button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatsCard({ title, value, change, icon: Icon, trend }: any) {
  return (
    <Card className="shadow-sm border-slate-200 rounded-[1.5rem] bg-white group hover:border-sky-200 transition-all">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-sky-500 group-hover:scale-110 transition-transform" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-slate-800 italic">{value}</div>
        <div className="flex items-center gap-2 mt-2">
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
            trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
          }`}>
            {change}
          </span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Growth Index</span>
        </div>
      </CardContent>
    </Card>
  );
}
