'use client'
import { useState } from 'react'
import AttendanceBadge from '../../../components/AttendanceBadge'
import type { AttendanceRecord } from '../../../lib/types'

type Props = { records: AttendanceRecord[] }

function getMonths(records: AttendanceRecord[]) {
  const set = new Set(records.map(r => r.date.substring(0, 7)))
  return Array.from(set).sort().reverse()
}

function monthLabel(m: string) {
  const [year, month] = m.split('-')
  return new Date(Number(year), Number(month) - 1).toLocaleDateString('th-TH', {
    year: 'numeric', month: 'long',
  })
}

export default function MonthFilter({ records }: Props) {
  const months   = getMonths(records)
  const [selected, setSelected] = useState(months[0] ?? '')

  const filtered = selected
    ? records.filter(r => r.date.startsWith(selected))
    : records

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Month tabs */}
      <div className="px-5 py-3 border-b border-gray-100 flex gap-2 overflow-x-auto">
        <button
          onClick={() => setSelected('')}
          className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition-colors ${
            selected === '' ? 'bg-[#1B5E20] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          ทั้งหมด
        </button>
        {months.map(m => (
          <button
            key={m}
            onClick={() => setSelected(m)}
            className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition-colors ${
              selected === m ? 'bg-[#1B5E20] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {monthLabel(m)}
          </button>
        ))}
      </div>

      {/* Table */}
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="text-left px-6 py-3 text-gray-500 font-medium">วันที่</th>
            <th className="text-left px-6 py-3 text-gray-500 font-medium">สถานะ</th>
            <th className="text-left px-6 py-3 text-gray-500 font-medium">หมายเหตุ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={3} className="px-6 py-10 text-center text-gray-400">
                ไม่มีข้อมูล
              </td>
            </tr>
          ) : (
            filtered.map(record => (
              <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-3 text-gray-700">
                  {new Date(record.date).toLocaleDateString('th-TH', {
                    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
                  })}
                </td>
                <td className="px-6 py-3">
                  <AttendanceBadge status={record.status} />
                </td>
                <td className="px-6 py-3 text-gray-500">{record.note ?? '—'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
