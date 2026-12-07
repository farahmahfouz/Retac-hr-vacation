import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function DonutChart({ data, total, centerLabel = 'days', daysLabel = 'days', emptyLabel = 'No data' }) {
  const sum = data.reduce((acc, item) => acc + item.value, 0)
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={232}>
        <PieChart>
          <Pie
            data={data.length ? data : [{ name: emptyLabel, value: 1, color: '#EDEFF6' }]}
            dataKey="value"
            innerRadius={64}
            outerRadius={94}
            paddingAngle={data.length > 1 ? 2 : 0}
            stroke="none"
            startAngle={90}
            endAngle={-270}
          >
            {(data.length ? data : [{ color: '#EDEFF6' }]).map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [`${value} ${daysLabel}`, name]}
            contentStyle={{ borderRadius: 12, border: '1px solid #EDEFF6', fontSize: 12 }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[22px] font-extrabold text-ink-900">{total ?? sum}</span>
        <span className="text-[11px] font-medium text-ink-400">{centerLabel}</span>
      </div>
    </div>
  )
}

export function TrendChart({ data, color = '#4F46E5', daysLabel = 'days', seriesLabel = 'Leave days' }) {
  return (
    <ResponsiveContainer width="100%" height={232}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 6" stroke="#EFF1F8" vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#A9AEC0' }} dy={8} />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#A9AEC0' }} width={44} allowDecimals={false} />
        <Tooltip
          formatter={(value) => [`${value} ${daysLabel}`, seriesLabel]}
          contentStyle={{ borderRadius: 12, border: '1px solid #EDEFF6', fontSize: 12 }}
        />
        <Area type="monotone" dataKey="days" stroke={color} strokeWidth={2.5} fill="url(#trendFill)" dot={false} activeDot={{ r: 4 }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
