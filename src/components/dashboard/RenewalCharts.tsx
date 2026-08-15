import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

export const RenewalCharts: React.FC = () => {
  const { services } = useApp();

  // Aggregate Category Breakdown
  const categoryMap: Record<string, number> = {};
  const monthlyTimeline: Record<string, number> = {
    'Jan': 0, 'Feb': 0, 'Mar': 0, 'Apr': 0, 'May': 0, 'Jun': 0,
    'Jul': 0, 'Aug': 0, 'Sep': 0, 'Oct': 0, 'Nov': 0, 'Dec': 0
  };

  services.forEach(svc => {
    categoryMap[svc.category] = (categoryMap[svc.category] || 0) + 1;

    if (svc.renewalDate) {
      const date = new Date(svc.renewalDate);
      const monthName = date.toLocaleString('default', { month: 'short' });
      if (monthlyTimeline[monthName] !== undefined) {
        monthlyTimeline[monthName] += svc.price || 0;
      }
    }
  });

  const categoryData = Object.keys(categoryMap).map(cat => ({
    name: cat,
    count: categoryMap[cat]
  }));

  const timelineData = Object.keys(monthlyTimeline).map(month => ({
    month,
    spend: monthlyTimeline[month]
  }));

  const COLORS = ['#0B1221', '#D4AF37', '#8A95A5', '#152035', '#C29F2D'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* 1. Monthly Renewal Spend Timeline Chart */}
      <div className="lg:col-span-2 cream-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#0B1221]">
              Renewal Projection Ledger
            </h3>
            <p className="text-xs text-[#0B1221]/70">
              Estimated total cost of renewals across upcoming months (₹)
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-[#0B1221] text-[#D4AF37] rounded-full">
            Real-Time
          </span>
        </div>

        <div className="h-64 w-full">
          {services.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-[#0B1221]/60 italic">
              Add services to see your monthly renewal expenditure curve.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#0B1221" opacity={0.1} />
                <XAxis dataKey="month" stroke="#0B1221" fontSize={11} tickLine={false} />
                <YAxis stroke="#0B1221" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1221',
                    borderRadius: '16px',
                    color: '#F5F1E3',
                    border: '1px solid #D4AF37'
                  }}
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Estimated Renewal']}
                />
                <Area
                  type="monotone"
                  dataKey="spend"
                  stroke="#0B1221"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorSpend)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 2. Category Distribution Chart */}
      <div className="cream-card p-6">
        <div className="mb-4">
          <h3 className="font-serif text-xl font-bold text-[#0B1221]">
            Category Breakdown
          </h3>
          <p className="text-xs text-[#0B1221]/70">
            Distribution of tracked items by category
          </p>
        </div>

        <div className="h-64 w-full">
          {categoryData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-[#0B1221]/60 italic">
              No categories tracked yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0B1221" opacity={0.1} />
                <XAxis type="number" stroke="#0B1221" fontSize={10} hide />
                <YAxis dataKey="name" type="category" stroke="#0B1221" fontSize={10} width={90} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1221',
                    borderRadius: '16px',
                    color: '#F5F1E3',
                    border: '1px solid #D4AF37'
                  }}
                />
                <Bar dataKey="count" radius={[0, 10, 10, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};
