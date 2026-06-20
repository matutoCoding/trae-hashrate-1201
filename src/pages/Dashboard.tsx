import { useStore } from '@/store'
import StatCard from '@/components/StatCard'
import QuotaRing from '@/components/QuotaRing'
import { MapPin, CalendarClock, Coins, Users, Activity, Clock } from 'lucide-react'
import { motion } from 'framer-motion'
import { format, subDays, isAfter, startOfMonth } from 'date-fns'

const statusConfig: Record<string, { label: string; cls: string }> = {
  confirmed: { label: '已确认', cls: 'bg-neon-green/20 text-neon-green' },
  cancelled: { label: '已取消', cls: 'bg-red-500/20 text-red-400' },
  completed: { label: '已完成', cls: 'bg-neon-blue/20 text-neon-blue' },
}

export default function Dashboard() {
  const venues = useStore(s => s.venues)
  const members = useStore(s => s.members)
  const reservations = useStore(s => s.reservations)
  const quotaRecords = useStore(s => s.quotaRecords)

  const activeVenues = venues.filter(v => v.status === 'active').length
  const ym = parseInt(format(new Date(), 'yyyyMM'))
  const monthReservations = reservations.filter(
    r => r.status === 'confirmed' && parseInt(format(new Date(r.date), 'yyyyMM')) === ym
  )
  const totalRemainQuota = quotaRecords.reduce((sum, q) => sum + q.remainQuota, 0)

  const sevenDaysAgo = subDays(new Date(), 7)
  const recentReservations = reservations
    .filter(r => isAfter(new Date(r.date), sevenDaysAgo))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10)

  const lowQuotaMembers = quotaRecords
    .filter(q => q.remainQuota <= 2)
    .map(q => {
      const member = members.find(m => m.id === q.memberId)
      return { ...q, name: member?.name ?? '未知', memberNo: member?.memberNo ?? '' }
    })

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="font-display text-3xl font-bold text-ice">
          总览<span className="text-neon-purple">仪表盘</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">轮滑场运营数据实时概览</p>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="启用场地区" value={activeVenues} icon={<MapPin size={20} />} color="purple" delay={0} />
        <StatCard label="本月预约数" value={monthReservations.length} icon={<CalendarClock size={20} />} color="blue" delay={0.1} />
        <StatCard label="剩余免费额度" value={totalRemainQuota} icon={<Coins size={20} />} color="green" delay={0.2} />
        <StatCard label="会员总数" value={members.length} icon={<Users size={20} />} color="amber" delay={0.3} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.4 }}
          className="rounded-xl border border-dark-800 bg-dark-900/60 p-5"
        >
          <div className="mb-4 flex items-center gap-2">
            <Activity size={18} className="text-neon-blue" />
            <h2 className="font-display text-lg font-semibold text-ice">近期预约</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-800 text-slate-400">
                  <th className="pb-2 text-left font-medium">日期</th>
                  <th className="pb-2 text-left font-medium">会员</th>
                  <th className="pb-2 text-left font-medium">场地</th>
                  <th className="pb-2 text-left font-medium">时段</th>
                  <th className="pb-2 text-left font-medium">状态</th>
                </tr>
              </thead>
              <tbody>
                {recentReservations.map(r => {
                  const member = members.find(m => m.id === r.memberId)
                  const venue = venues.find(v => v.id === r.venueId)
                  const sc = statusConfig[r.status]
                  return (
                    <tr key={r.id} className="border-b border-dark-800/50">
                      <td className="py-2 text-slate-300">{r.date}</td>
                      <td className="py-2 text-slate-300">{member?.name ?? '—'}</td>
                      <td className="py-2 text-slate-300">{venue?.name ?? '—'}</td>
                      <td className="py-2 text-slate-300">{r.startTime}-{r.endTime}</td>
                      <td className="py-2">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs ${sc.cls}`}>{sc.label}</span>
                      </td>
                    </tr>
                  )
                })}
                {recentReservations.length === 0 && (
                  <tr><td colSpan={5} className="py-6 text-center text-slate-500">暂无近期预约</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.4 }}
          className="rounded-xl border border-dark-800 bg-dark-900/60 p-5"
        >
          <div className="mb-4 flex items-center gap-2">
            <Clock size={18} className="text-neon-amber" />
            <h2 className="font-display text-lg font-semibold text-ice">额度预警</h2>
          </div>
          <div className="space-y-3">
            {lowQuotaMembers.map(q => (
              <div key={q.id} className="flex items-center justify-between rounded-lg border border-dark-800 bg-dark-800/40 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-ice">{q.name}</p>
                  <p className="text-xs text-slate-400">{q.usedQuota}/{q.totalQuota} 已使用</p>
                </div>
                <QuotaRing used={q.usedQuota} total={q.totalQuota} size={40} strokeWidth={3} />
              </div>
            ))}
            {lowQuotaMembers.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-500">暂无额度预警</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
