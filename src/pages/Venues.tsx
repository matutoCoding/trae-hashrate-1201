import { useState } from 'react'
import { useStore, DAY_NAMES } from '@/store'
import Modal from '@/components/Modal'
import { Plus, Archive, MapPin, Users, Clock, Eye } from 'lucide-react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval, getDay } from 'date-fns'

const HOURS = Array.from({ length: 12 }, (_, i) => i + 9)
const SLOT_COLORS = [
  'bg-neon-purple/30 border-neon-purple/50',
  'bg-neon-blue/30 border-neon-blue/50',
  'bg-neon-green/30 border-neon-green/50',
  'bg-purple-500/30 border-purple-500/50',
  'bg-cyan-500/30 border-cyan-500/50',
]

export default function Venues() {
  const navigate = useNavigate()
  const { venues, members, reservations, addVenue, archiveVenue, updateVenue } = useStore()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', capacity: '', openHours: '09:00-21:00' })

  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const handleSubmit = () => {
    if (!form.name || !form.capacity) return
    addVenue({
      name: form.name,
      capacity: Number(form.capacity),
      status: 'active',
      openHours: form.openHours,
    })
    setForm({ name: '', capacity: '', openHours: '09:00-21:00' })
    setShowModal(false)
  }

  const handleToggleArchive = (id: string, status: string) => {
    if (status === 'active') {
      archiveVenue(id)
    } else {
      updateVenue(id, { status: 'active' })
    }
  }

  const weekReservations = reservations.filter(r => {
    const d = new Date(r.date)
    return d >= weekStart && d <= weekEnd && r.status === 'confirmed'
  })

  const getMemberName = (id: string) => members.find(m => m.id === id)?.name ?? '未知'

  const getSlotColor = (id: string) => {
    let hash = 0
    for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash)
    return SLOT_COLORS[Math.abs(hash) % SLOT_COLORS.length]
  }

  const getSlotPosition = (time: string) => {
    const [h] = time.split(':').map(Number)
    return ((h - 9) / 12) * 100
  }

  const getSlotHeight = (start: string, end: string) => {
    const [sh] = start.split(':').map(Number)
    const [eh] = end.split(':').map(Number)
    return ((eh - sh) / 12) * 100
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold neon-text">场地排期</h1>
        <button className="neon-btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" />新增场地区
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {venues.map(venue => {
          const venueReservations = weekReservations.filter(r => r.venueId === venue.id)
          const occupancy = venueReservations.length
          const pct = Math.min(100, Math.round((occupancy / venue.capacity) * 100))
          const isActive = venue.status === 'active'

          return (
            <motion.div
              key={venue.id}
              whileHover={{ y: -4, boxShadow: '0 0 24px rgba(139,92,246,0.3)' }}
              className="bg-dark-800 border border-dark-700/80 rounded-xl p-5 transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display font-semibold text-ice text-lg">{venue.name}</h3>
                  <div className="flex items-center gap-1.5 text-sm text-slate-400 mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{venue.openHours}</span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isActive ? 'bg-neon-green/20 text-neon-green' : 'bg-slate-600/30 text-slate-400'}`}>
                  {isActive ? '营业中' : '已归档'}
                </span>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Users className="w-3.5 h-3.5" />容量
                  </span>
                  <span className="text-ice">{occupancy}/{venue.capacity}</span>
                </div>
                <div className="h-2 bg-dark-900 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-neon-purple to-neon-blue transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/venues/${venue.id}`)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-neon-purple/10 text-neon-purple hover:bg-neon-purple/20 transition-colors text-sm"
                >
                  <Eye className="w-3.5 h-3.5" />查看排期
                </button>
                <button
                  onClick={() => handleToggleArchive(venue.id, venue.status)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-dark-700/50 text-slate-400 hover:bg-dark-700 hover:text-ice transition-colors text-sm"
                >
                  <Archive className="w-3.5 h-3.5" />{isActive ? '归档' : '启用'}
                </button>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div>
        <h2 className="text-xl font-display font-semibold neon-text mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5" />本周排期
        </h2>
        <div className="bg-dark-800 border border-dark-700/80 rounded-xl overflow-hidden">
          <div className="grid grid-cols-8 border-b border-dark-700/50">
            <div className="p-3 text-sm text-slate-500" />
            {weekDays.map(day => (
              <div key={day.toISOString()} className="p-3 text-center border-l border-dark-700/50">
                <div className="text-xs text-slate-500">{DAY_NAMES[String(getDay(day))]}</div>
                <div className="text-sm text-ice font-medium">{format(day, 'MM/dd')}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-8">
            <div className="border-r border-dark-700/50">
              {HOURS.map(h => (
                <div key={h} className="h-12 flex items-start justify-end pr-2 pt-0.5 text-xs text-slate-500">
                  {String(h).padStart(2, '0')}:00
                </div>
              ))}
            </div>

            {weekDays.map(day => {
              const dateStr = format(day, 'yyyy-MM-dd')
              const dayReservations = weekReservations.filter(r => r.date === dateStr)

              return (
                <div key={day.toISOString()} className="relative border-l border-dark-700/50">
                  {HOURS.map(h => (
                    <div key={h} className="h-12 border-b border-dark-700/30" />
                  ))}
                  {dayReservations.map(r => {
                    const top = getSlotPosition(r.startTime)
                    const height = getSlotHeight(r.startTime, r.endTime)
                    const venueName = venues.find(v => v.id === r.venueId)?.name ?? ''
                    return (
                      <div
                        key={r.id}
                        className={`absolute left-1 right-1 rounded-md border px-1.5 py-0.5 text-xs overflow-hidden ${getSlotColor(r.venueId)}`}
                        style={{ top: `${top}%`, height: `${height}%` }}
                      >
                        <div className="font-medium text-ice truncate">{getMemberName(r.memberId)}</div>
                        <div className="text-slate-300 truncate">{r.startTime}-{r.endTime}</div>
                        <div className="text-slate-400 truncate">{venueName}</div>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="新增场地区">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">场地名称</label>
            <input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-dark-900 border border-dark-700/80 text-ice focus:outline-none focus:border-neon-purple"
              placeholder="如：D区-练习场"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">容量</label>
            <input
              type="number"
              value={form.capacity}
              onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-dark-900 border border-dark-700/80 text-ice focus:outline-none focus:border-neon-purple"
              placeholder="最大容纳人数"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">营业时间</label>
            <input
              value={form.openHours}
              onChange={e => setForm(f => ({ ...f, openHours: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-dark-900 border border-dark-700/80 text-ice focus:outline-none focus:border-neon-purple"
              placeholder="如：09:00-21:00"
            />
          </div>
          <button
            onClick={handleSubmit}
            disabled={!form.name || !form.capacity}
            className="w-full neon-btn-primary py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            确认添加
          </button>
        </div>
      </Modal>
    </div>
  )
}
