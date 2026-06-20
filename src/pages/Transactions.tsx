import { useState, useMemo } from 'react'
import { useStore, GEAR_TYPES } from '@/store'
import { Receipt, Download, Filter, Search, Package, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'

export default function Transactions() {
  const { transactions, members, returnGear } = useStore()
  const [search, setSearch] = useState('')
  const [payFilter, setPayFilter] = useState<'all' | 'free' | 'self_pay'>('all')
  const [dateStart, setDateStart] = useState('')
  const [dateEnd, setDateEnd] = useState('')
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

  const filtered = useMemo(() => {
    return transactions.filter(tx => {
      const member = members.find(m => m.id === tx.memberId)
      if (search && member && !member.name.includes(search)) return false
      if (payFilter !== 'all' && tx.paymentType !== payFilter) return false
      if (dateStart && tx.date < dateStart) return false
      if (dateEnd && tx.date > dateEnd) return false
      return true
    })
  }, [transactions, members, search, payFilter, dateStart, dateEnd])

  const toggleRow = (id: string) => {
    setExpandedRows(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const exportCSV = () => {
    const header = '日期,会员,类型,支付方式,金额,护具租借'
    const rows = filtered.map(tx => {
      const member = members.find(m => m.id === tx.memberId)
      const typeLabel = tx.type === 'entry' ? '入场' : '护具租借'
      const payLabel = tx.paymentType === 'free' ? '免费' : `自费¥${tx.amount}`
      const gearInfo = tx.gearRentals?.map(g => `${g.gearType}x${g.quantity} ¥${g.unitPrice} ${g.returnStatus === 'returned' ? '已归还' : '未归还'}`).join('; ') ?? ''
      return `${tx.date},${member?.name ?? ''},${typeLabel},${payLabel},${tx.amount},"${gearInfo}"`
    })
    const csv = '\uFEFF' + [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `消费明细_${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const getMemberName = (id: string) => members.find(m => m.id === id)?.name ?? '未知'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-neon-purple/20 flex items-center justify-center">
            <Receipt className="w-5 h-5 text-neon-purple" />
          </div>
          <h1 className="text-2xl font-display font-bold text-ice">消费明细</h1>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-700 hover:bg-dark-600 text-ice/80 hover:text-ice transition-colors border border-dark-600/50"
        >
          <Download className="w-4 h-4" />
          导出CSV
        </button>
      </div>

      <div className="bg-dark-800 rounded-xl border border-dark-700/50 p-4">
        <div className="flex items-center gap-2 mb-3 text-ice/60 text-sm">
          <Filter className="w-4 h-4" />
          <span>筛选</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ice/40" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="搜索会员姓名..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-dark-700 border border-dark-600/50 text-ice text-sm placeholder:text-ice/30 focus:outline-none focus:border-neon-purple/50"
            />
          </div>
          <select
            value={payFilter}
            onChange={e => setPayFilter(e.target.value as 'all' | 'free' | 'self_pay')}
            className="px-3 py-2 rounded-lg bg-dark-700 border border-dark-600/50 text-ice text-sm focus:outline-none focus:border-neon-purple/50"
          >
            <option value="all">全部</option>
            <option value="free">免费</option>
            <option value="self_pay">自费</option>
          </select>
          <input
            type="date"
            value={dateStart}
            onChange={e => setDateStart(e.target.value)}
            className="px-3 py-2 rounded-lg bg-dark-700 border border-dark-600/50 text-ice text-sm focus:outline-none focus:border-neon-purple/50"
          />
          <span className="self-center text-ice/40">至</span>
          <input
            type="date"
            value={dateEnd}
            onChange={e => setDateEnd(e.target.value)}
            className="px-3 py-2 rounded-lg bg-dark-700 border border-dark-600/50 text-ice text-sm focus:outline-none focus:border-neon-purple/50"
          />
        </div>
      </div>

      <div className="bg-dark-800 rounded-xl border border-dark-700/50 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-700/50">
              <th className="text-left px-4 py-3 text-xs font-medium text-ice/50 uppercase tracking-wider">日期</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-ice/50 uppercase tracking-wider">会员</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-ice/50 uppercase tracking-wider">类型</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-ice/50 uppercase tracking-wider">支付方式</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-ice/50 uppercase tracking-wider">金额</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-ice/50 uppercase tracking-wider">护具租借</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(tx => {
              const expanded = expandedRows.has(tx.id)
              const hasGear = tx.gearRentals && tx.gearRentals.length > 0
              const dotColor = tx.paymentType === 'free' ? 'bg-neon-green' : 'bg-neon-amber'
              return (
                <motion.tr
                  key={tx.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-dark-700/30 hover:bg-dark-700/30 transition-colors"
                >
                  <td className="px-4 py-3 text-sm text-ice/80">
                    <span className={`inline-block w-2 h-2 rounded-full ${dotColor} mr-2`} />
                    {tx.date}
                  </td>
                  <td className="px-4 py-3 text-sm text-ice/80">{getMemberName(tx.memberId)}</td>
                  <td className="px-4 py-3 text-sm text-ice/80">
                    {tx.type === 'entry' ? '入场' : '护具租借'}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {tx.paymentType === 'free' ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-neon-green/20 text-neon-green">免费</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-neon-amber/20 text-neon-amber">自费 ¥{tx.amount}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-ice/80 text-right">¥{tx.amount}</td>
                  <td className="px-4 py-3 text-sm">
                    {hasGear ? (
                      <div>
                        <button
                          onClick={() => toggleRow(tx.id)}
                          className="flex items-center gap-1 text-neon-purple hover:text-neon-blue transition-colors"
                        >
                          <Package className="w-3.5 h-3.5" />
                          <span>{tx.gearRentals!.length}件</span>
                          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                        {expanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            className="mt-2 space-y-1.5 pl-1"
                          >
                            {tx.gearRentals!.map(g => (
                              <div key={g.id} className="flex items-center gap-2 text-xs text-ice/60">
                                <span>{g.gearType}</span>
                                <span>x{g.quantity}</span>
                                <span>¥{g.unitPrice}</span>
                                {g.returnStatus === 'returned' ? (
                                  <span className="px-1.5 py-0.5 rounded-full bg-neon-green/20 text-neon-green text-[10px]">已归还</span>
                                ) : (
                                  <span className="flex items-center gap-1">
                                    <span className="px-1.5 py-0.5 rounded-full bg-neon-amber/20 text-neon-amber text-[10px]">未归还</span>
                                    <button
                                      onClick={() => returnGear(g.id, tx.id)}
                                      className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-neon-purple/20 text-neon-purple hover:bg-neon-purple/30 transition-colors text-[10px]"
                                    >
                                      <RotateCcw className="w-2.5 h-2.5" />
                                      归还
                                    </button>
                                  </span>
                                )}
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </div>
                    ) : (
                      <span className="text-ice/30">—</span>
                    )}
                  </td>
                </motion.tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-ice/30 text-sm">暂无消费记录</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
