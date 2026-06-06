import type { LucideIcon } from 'lucide-react'

type Props = {
  label: string
  value: string | number
  sub?: string
  icon: LucideIcon
  color: 'green' | 'red' | 'yellow' | 'blue'
}

const colorMap = {
  green:  { border: 'border-green-500',  bg: 'bg-green-50',  icon: 'text-green-600',  value: 'text-green-700' },
  red:    { border: 'border-red-500',    bg: 'bg-red-50',    icon: 'text-red-600',    value: 'text-red-700' },
  yellow: { border: 'border-yellow-500', bg: 'bg-yellow-50', icon: 'text-yellow-600', value: 'text-yellow-700' },
  blue:   { border: 'border-blue-500',   bg: 'bg-blue-50',   icon: 'text-blue-600',   value: 'text-blue-700' },
}

export default function StatsCard({ label, value, sub, icon: Icon, color }: Props) {
  const c = colorMap[color]
  return (
    <div className={`bg-white rounded-xl shadow-sm border-l-4 ${c.border} p-5 flex items-center gap-4`}>
      <div className={`p-3 rounded-lg ${c.bg}`}>
        <Icon className={`w-6 h-6 ${c.icon}`} />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className={`text-2xl font-bold ${c.value}`}>{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
