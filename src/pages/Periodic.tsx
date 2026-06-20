import { useState } from 'react'
import { useStore, DAY_NAMES, GEAR_TYPES, SELF_PAY_PRICE } from '@/store'
import Modal from '@/components/Modal'
import QuotaRing from '@/components/QuotaRing'
import { Plus, Trash2, Play, AlertTriangle, Check, CalendarClock, Edit2, LogIn } from 'lucide-react'
import { motion } from 'framer-motion'
import type { PreviewItem, Reservation } from '@/types'

const defaultForm = { memberId: '', venueId: '', dayOfWeek: '1', startTime: '09:00', endTime: '11:00', validFrom: '', validTo: '' }

const statusLabel: Record<string, string> = {
  confirmed: '已确认',
  completed: '已完成',
  cancelled: '已取消',
}
const statusColor: Record<string, string> = {
  confirmed: 'bg-neon-green/15 text-neon-green',
  completed: 'bg-neon-blue/15 text-neon-blue',
  cancelled: 'bg-neon-amber/15 text-neon-amber',
}

export default function Periodic() {
  const store = useStore()
  const { periodicRules, members, venues, reservations, quotaRecords, addPeriodicRule, deletePeriodicRule, previewPeriodicGeneration, confirmPeriodicGeneration, cancelReservation, updateReservation, checkIn } = store

  const [ruleModal, setRuleModal] = useState(false)
  const [form, setForm] = useState(defaultForm)
  const [genModal, setGenModal] = useState(false)
  const [activeRuleId, setActiveRuleId] = useState('')
  const [genStart, setGenStart] = useState('')
  const [genEnd, setGenEnd] = useState('')
  const [preview, setPreview] = useState<PreviewItem[]>([])

  const [editModal, setEditModal] = useState(false)
  const [editTarget, setEditTarget] = useState<Reservation | null>(null)
  const [editForm, setEditForm] = useState({ date: '', startTime: '', endTime: '', venueId: '' })

  const [checkInModal, setCheckInModal] = useState(false)
  const [checkInTarget, setCheckInTarget] = useState<Reservation | null>(null)
  const [selectedGear, setSelectedGear] = useState<string[]>([])

  const memberMap = Object.fromEntries(members.map(m => [m.id, m.name]))
  const venueMap = Object.fromEntries(venues.map(v => [v.id, v.name]))

  const handleAddRule = () => {
    if (!form.memberId || !form.venueId || !form.validFrom || !form.validTo) return
    addPeriodicRule(form)
    setForm(defaultForm)
    setRuleModal(false)
  }

  const openGen = (ruleId: string) => {
    setActiveRuleId(ruleId)
    const rule = periodicRules.find(r => r.id === ruleId)
    if (rule) {
      setGenStart(rule.validFrom)
      setGenEnd(rule.validTo)
    }
    setPreview([])
    setGenModal(true)
  }

  const handlePreview = () => {
    if (!genStart || !genEnd) return
    const items = previewPeriodicGeneration(activeRuleId, genStart, genEnd)
    setPreview(items)
  }

  const toggleSelect = (idx: number) => {
    setPreview(prev => prev.map((it, i) => i === idx ? { ...it, selected: !it.selected } : it))
  }

  const handleConfirm = () => {
    confirmPeriodicGeneration(preview, activeRuleId)
    setGenModal(false)
    setPreview([])
  }

  const openEdit = (r: Reservation) => {
    setEditTarget(r)
    setEditForm({ date: r.date, startTime: r.startTime, endTime: r.endTime, venueId: r.venueId })
    setEditModal(true)
  }

  const handleSaveEdit = () => {
    if (!editTarget) return
    updateReservation(editTarget.id, editForm)
    setEditModal(false)
    setEditTarget(null)
  }

  const openCheckIn = (r: Reservation) => {
    setCheckInTarget(r)
    setSelectedGear([])
    setCheckInModal(true)
  }

  const toggleGear = (name: string) => {
    setSelectedGear(prev => prev.includes(name) ? prev.filter(g => g !== name) : [...prev, name])
  }

  const handleCheckIn = () => {
    if (!checkInTarget) return
    checkIn(checkInTarget.id, selectedGear)
    setCheckInModal(false)
    setCheckInTarget(null)
    setSelectedGear([])
  }

  const periodicReservations = reservations.filter(r => r.source === 'periodic').sort((a, b) => b.date.localeCompare(a.date))

  const getQuotaInfo = (memberId: string) => {
    const ym = parseInt(new Date().toISOString().slice(0, 7).replace('-', ''))
    return quotaRecords.find(q => q.memberId === memberId && q.yearMonth === ym)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold neon-text flex items-center gap-3">
          <CalendarClock className="w-7 h-7" /> 周期生成
        </h1>
        <button onClick={() => setRuleModal(true)} className="neon-btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> 新增周期规则
        </button>
      </div>

      <div className="grid gap-4">
        {periodicRules.map(rule => (
          <motion.div key={rule.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5 flex items-center justify-between">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <span className="text-neon-purple font-medium">{memberMap[rule.memberId]}</span>
              <span className="text-slate-400">{venueMap[rule.venueId]}</span>
              <span className="text-neon-blue">{DAY_NAMES[rule.dayOfWeek]}</span>
              <span className="text-ice">{rule.startTime}–{rule.endTime}</span>
              <span className="text-slate-500">{rule.validFrom} ~ {rule.validTo}</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => openGen(rule.id)} className="neon-btn-ghost flex items-center gap-1.5 text-xs px-3 py-1.5">
                <Play className="w-3.5 h-3.5" /> 批量生成
              </button>
              <button onClick={() => deletePeriodicRule(rule.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-neon-amber hover:bg-neon-amber/10 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
        {periodicRules.length === 0 && <p className="text-slate-500 text-sm text-center py-10">暂无周期规则</p>}
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold text-ice mb-4">周期预约记录</h2>
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-700/50 text-slate-500">
                  <th className="text-left px-5 py-3 font-medium">日期</th>
                  <th className="text-left px-5 py-3 font-medium">会员</th>
                  <th className="text-left px-5 py-3 font-medium">场地</th>
                  <th className="text-left px-5 py-3 font-medium">时段</th>
                  <th className="text-left px-5 py-3 font-medium">状态</th>
                  <th className="text-right px-5 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {periodicReservations.slice(0, 30).map(r => {
                  const quota = getQuotaInfo(r.memberId)
                  return (
                    <tr key={r.id} className={`border-b border-dark-700/30 hover:bg-dark-700/20 transition-colors ${r.status === 'cancelled' ? 'opacity-50' : ''}`}>
                      <td className="px-5 py-3 text-ice">{r.date}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span>{memberMap[r.memberId]}</span>
                          {quota && <span className="text-xs text-slate-500">余{quota.remainQuota}次</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-400">{venueMap[r.venueId]}</td>
                      <td className="px-5 py-3 text-ice">{r.startTime}–{r.endTime}</td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${statusColor[r.status] || ''}`}>
                          {statusLabel[r.status] || r.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {r.status === 'confirmed' && (
                            <>
                              <button onClick={() => openEdit(r)} className="text-xs text-neon-blue hover:underline flex items-center gap-1">
                                <Edit2 className="w-3 h-3" />调整
                              </button>
                              <button onClick={() => openCheckIn(r)} className="text-xs text-neon-green hover:underline flex items-center gap-1">
                                <LogIn className="w-3 h-3" />办理入场
                              </button>
                              <button onClick={() => cancelReservation(r.id)} className="text-xs text-neon-amber hover:underline">取消</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {periodicReservations.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-slate-500">暂无记录</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal open={ruleModal} onClose={() => setRuleModal(false)} title="新增周期规则">
        <div className="space-y-4">
          {([
            ['会员', 'memberId', members.map(m => ({ v: m.id, l: m.name }))],
            ['场地', 'venueId', venues.map(v => ({ v: v.id, l: v.name }))],
          ] as const).map(([label, key, opts]) => (
            <div key={key}>
              <label className="block text-xs text-slate-400 mb-1">{label}</label>
              <select value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none">
                <option value="">请选择</option>
                {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
            </div>
          ))}
          <div>
            <label className="block text-xs text-slate-400 mb-1">星期</label>
            <select value={form.dayOfWeek} onChange={e => setForm(f => ({ ...f, dayOfWeek: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none">
              {Object.entries(DAY_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">开始时间</label>
              <input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">结束时间</label>
              <input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">生效日期</label>
              <input type="date" value={form.validFrom} onChange={e => setForm(f => ({ ...f, validFrom: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">截止日期</label>
              <input type="date" value={form.validTo} onChange={e => setForm(f => ({ ...f, validTo: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none" />
            </div>
          </div>
          <button onClick={handleAddRule} className="w-full neon-btn-primary py-2.5 text-sm mt-2">提交</button>
        </div>
      </Modal>

      <Modal open={genModal} onClose={() => setGenModal(false)} title="批量生成预约" width="max-w-2xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">开始日期</label>
              <input type="date" value={genStart} onChange={e => setGenStart(e.target.value)} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">结束日期</label>
              <input type="date" value={genEnd} onChange={e => setGenEnd(e.target.value)} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none" />
            </div>
          </div>
          <button onClick={handlePreview} className="neon-btn-ghost text-sm px-4 py-2">预览生成</button>

          {preview.length > 0 && (
            <div className="max-h-64 overflow-auto rounded-lg border border-dark-600">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-dark-700">
                  <tr className="text-slate-400">
                    <th className="px-3 py-2 text-left w-8"></th>
                    <th className="px-3 py-2 text-left">日期</th>
                    <th className="px-3 py-2 text-left">星期</th>
                    <th className="px-3 py-2 text-left">时段</th>
                    <th className="px-3 py-2 text-left">场地</th>
                    <th className="px-3 py-2 text-left">会员</th>
                    <th className="px-3 py-2 text-left">冲突</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((it, i) => (
                    <tr key={it.date + i} className={`border-b border-dark-700/30 ${it.conflict ? 'bg-neon-amber/5' : ''}`}>
                      <td className="px-3 py-2">
                        <button onClick={() => toggleSelect(i)} className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${it.selected ? 'bg-neon-purple border-neon-purple' : 'border-dark-500'}`}>
                          {it.selected && <Check className="w-3 h-3 text-ice" />}
                        </button>
                      </td>
                      <td className="px-3 py-2 text-ice">{it.date}</td>
                      <td className="px-3 py-2">{it.dayOfWeek}</td>
                      <td className="px-3 py-2 text-ice">{it.startTime}–{it.endTime}</td>
                      <td className="px-3 py-2 text-slate-400">{it.venueName}</td>
                      <td className="px-3 py-2">{it.memberName}</td>
                      <td className="px-3 py-2">
                        {it.conflict ? <span className="text-neon-amber flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" />冲突</span> : <span className="text-neon-green">无</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {preview.length > 0 && (
            <button onClick={handleConfirm} className="w-full neon-btn-primary py-2.5 text-sm">
              确认生成（{preview.filter(i => i.selected && !i.conflict).length} 条）
            </button>
          )}
        </div>
      </Modal>

      <Modal open={editModal} onClose={() => setEditModal(false)} title="调整预约">
        {editTarget && (
          <div className="space-y-4">
            <div className="glass-card rounded-lg p-3 border border-dark-600/50 text-sm text-slate-400">
              <span className="text-ice font-medium">{memberMap[editTarget.memberId]}</span> 的预约
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">日期</label>
              <input type="date" value={editForm.date} onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">开始时间</label>
                <input type="time" value={editForm.startTime} onChange={e => setEditForm(f => ({ ...f, startTime: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">结束时间</label>
                <input type="time" value={editForm.endTime} onChange={e => setEditForm(f => ({ ...f, endTime: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">场地区</label>
              <select value={editForm.venueId} onChange={e => setEditForm(f => ({ ...f, venueId: e.target.value }))} className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-ice focus:border-neon-purple outline-none">
                {venues.filter(v => v.status === 'active').map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
            <button onClick={handleSaveEdit} className="w-full neon-btn-primary py-2.5 text-sm">保存调整</button>
          </div>
        )}
      </Modal>

      <Modal open={checkInModal} onClose={() => setCheckInModal(false)} title="办理入场" width="max-w-md">
        {checkInTarget && (() => {
          const member = members.find(m => m.id === checkInTarget.memberId)
          const quota = getQuotaInfo(checkInTarget.memberId)
          const isFree = quota ? quota.remainQuota > 0 : true
          return (
            <div className="space-y-4">
              <div className="glass-card rounded-lg p-4 border border-dark-600/50">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
                    {member?.name[0]}
                  </div>
                  <div>
                    <p className="text-ice font-medium">{member?.name}</p>
                    <p className="text-xs text-slate-400">{checkInTarget.date} {checkInTarget.startTime}–{checkInTarget.endTime} · {venueMap[checkInTarget.venueId]}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2">
                    <QuotaRing used={quota?.usedQuota ?? 0} total={quota?.totalQuota ?? 1} size={36} strokeWidth={3} />
                    <span className="text-sm text-slate-400">
                      剩余 <span className={isFree ? 'text-neon-green font-bold' : 'text-neon-amber font-bold'}>{quota?.remainQuota ?? '?'}</span> 次免费额度
                    </span>
                  </div>
                </div>
                <div className={`mt-3 px-3 py-2 rounded-lg text-sm font-medium ${isFree ? 'bg-neon-green/10 text-neon-green border border-neon-green/20' : 'bg-neon-amber/10 text-neon-amber border border-neon-amber/20'}`}>
                  {isFree ? '本次入场将扣减1次免费额度' : `额度已用完，本次按自费计 ¥${SELF_PAY_PRICE}`}
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-400 mb-2">护具租借（可选）</p>
                <div className="grid grid-cols-2 gap-2">
                  {GEAR_TYPES.map(g => {
                    const checked = selectedGear.includes(g.name)
                    return (
                      <button
                        key={g.name}
                        onClick={() => toggleGear(g.name)}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg border text-sm transition-colors ${checked ? 'bg-neon-purple/15 border-neon-purple/40 text-ice' : 'bg-dark-700 border-dark-600 text-slate-400 hover:border-dark-500'}`}
                      >
                        <span>{g.name}</span>
                        <span className="text-xs">¥{g.price}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between px-1 text-sm">
                <span className="text-slate-400">入场费</span>
                <span className={isFree ? 'text-neon-green' : 'text-neon-amber'}>{isFree ? '免费' : `¥${SELF_PAY_PRICE}`}</span>
              </div>
              {selectedGear.length > 0 && (
                <div className="flex items-center justify-between px-1 text-sm">
                  <span className="text-slate-400">护具合计</span>
                  <span className="text-ice">¥{selectedGear.reduce((s, name) => { const g = GEAR_TYPES.find(gt => gt.name === name); return s + (g?.price ?? 0) }, 0)}</span>
                </div>
              )}
              <div className="flex items-center justify-between px-1 text-sm border-t border-dark-600 pt-2">
                <span className="text-ice font-medium">合计</span>
                <span className="text-neon-purple font-bold text-lg">
                  ¥{(isFree ? 0 : SELF_PAY_PRICE) + selectedGear.reduce((s, name) => { const g = GEAR_TYPES.find(gt => gt.name === name); return s + (g?.price ?? 0) }, 0)}
                </span>
              </div>

              <button onClick={handleCheckIn} className="w-full neon-btn-primary py-2.5 text-sm">
                确认办理入场
              </button>
            </div>
          )
        })()}
      </Modal>
    </div>
  )
}
