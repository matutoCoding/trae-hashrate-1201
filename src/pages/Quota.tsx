import { useState } from 'react'
import { useStore } from '@/store'
import Modal from '@/components/Modal'
import QuotaRing from '@/components/QuotaRing'
import { Coins, RotateCcw, Edit2, AlertTriangle, User, TrendingUp, TrendingDown } from 'lucide-react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'

export default function Quota() {
  const { members, quotaRecords, transactions, adjustQuota, resetMonthlyQuotas } = useStore()
  const [adjustMemberId, setAdjustMemberId] = useState<string | null>(null)
  const [newTotal, setNewTotal] = useState<number>(0)
  const [showResetModal, setShowResetModal] = useState(false)

  const totalUsed = quotaRecords.reduce((s, q) => s + q.usedQuota, 0)
  const totalRemain = quotaRecords.reduce((s, q) => s + q.remainQuota, 0)
  const selfPayCount = transactions.filter(t => t.paymentType === 'self_pay').length

  const adjustMember = adjustMemberId ? members.find(m => m.id === adjustMemberId) : null
  const adjustQuotaRecord = adjustMemberId ? quotaRecords.find(q => q.memberId === adjustMemberId) : null

  const handleAdjust = () => {
    if (adjustMemberId && newTotal > 0) {
      adjustQuota(adjustMemberId, newTotal)
      setAdjustMemberId(null)
      setNewTotal(0)
    }
  }

  const openAdjustModal = (memberId: string) => {
    const q = quotaRecords.find(q => q.memberId === memberId)
    setNewTotal(q?.totalQuota ?? 0)
    setAdjustMemberId(memberId)
  }

  const handleReset = () => {
    resetMonthlyQuotas()
    setShowResetModal(false)
  }

  const stats = [
    { label: '会员总数', value: members.length, icon: User, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
    { label: '本月已用额度', value: totalUsed, icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    { label: '本月剩余额度', value: totalRemain, icon: TrendingDown, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    { label: '超额自费人次', value: selfPayCount, icon: Coins, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold neon-text font-display">额度管控</h1>
        <button className="neon-btn-primary flex items-center gap-2" onClick={() => setShowResetModal(true)}>
          <RotateCcw className="w-4 h-4" />
          月度额度重置
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`glass-card rounded-xl p-4 border ${s.border}`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-xs text-slate-400">{s.label}</p>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-700/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">会员</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">会员编号</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-slate-400 uppercase tracking-wider">免费额度</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-slate-400 uppercase tracking-wider">已用</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-slate-400 uppercase tracking-wider">剩余</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-slate-400 uppercase tracking-wider">进度</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-slate-400 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m, i) => {
              const q = quotaRecords.find(q => q.memberId === m.id)
              const isExhausted = q?.remainQuota === 0
              return (
                <motion.tr
                  key={m.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className={`border-b border-dark-700/30 transition-colors ${isExhausted ? 'bg-amber-500/5' : 'hover:bg-dark-700/30'}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 text-xs font-bold">
                        {m.name[0]}
                      </div>
                      <span className="text-ice font-medium">{m.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-sm">{m.memberNo}</td>
                  <td className="px-4 py-3 text-center text-slate-300">{q?.totalQuota ?? 0}</td>
                  <td className="px-4 py-3 text-center text-blue-400">{q?.usedQuota ?? 0}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={isExhausted ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                      {q?.remainQuota ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex justify-center">
                    <QuotaRing used={q?.usedQuota ?? 0} total={q?.totalQuota ?? 1} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => openAdjustModal(m.id)}
                      className="neon-btn-ghost text-xs px-3 py-1 flex items-center gap-1 mx-auto"
                    >
                      <Edit2 className="w-3 h-3" />
                      调整额度
                    </button>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Modal open={!!adjustMemberId} onClose={() => setAdjustMemberId(null)} title="调整额度">
        {adjustMember && adjustQuotaRecord && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 text-lg font-bold mx-auto mb-2">
                {adjustMember.name[0]}
              </div>
              <p className="text-ice text-lg font-medium">{adjustMember.name}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="glass-card rounded-lg p-3 border border-purple-500/20">
                <p className="text-xs text-slate-400">总额度</p>
                <p className="text-lg font-bold text-purple-400">{adjustQuotaRecord.totalQuota}</p>
              </div>
              <div className="glass-card rounded-lg p-3 border border-blue-500/20">
                <p className="text-xs text-slate-400">已用</p>
                <p className="text-lg font-bold text-blue-400">{adjustQuotaRecord.usedQuota}</p>
              </div>
              <div className="glass-card rounded-lg p-3 border border-emerald-500/20">
                <p className="text-xs text-slate-400">剩余</p>
                <p className="text-lg font-bold text-emerald-400">{adjustQuotaRecord.remainQuota}</p>
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-400 block mb-1">新总额度</label>
              <input
                type="number"
                min={1}
                value={newTotal}
                onChange={e => setNewTotal(Number(e.target.value))}
                className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-ice focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
            <button onClick={handleAdjust} className="neon-btn-primary w-full py-2">
              确认调整
            </button>
          </div>
        )}
      </Modal>

      <Modal open={showResetModal} onClose={() => setShowResetModal(false)} title="月度额度重置">
        <div className="space-y-4">
          <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
            <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-amber-300 font-medium">确认重置所有会员月度额度？</p>
              <p className="text-amber-400/70 text-sm mt-1">
                此操作将重置所有会员的已用额度为 0，剩余额度恢复为各自的月度免费额度。当前月度：{format(new Date(), 'yyyy年MM月')}
              </p>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="w-full py-2 rounded-full font-medium bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/30 hover:shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all"
          >
            确认重置
          </button>
        </div>
      </Modal>
    </div>
  )
}
