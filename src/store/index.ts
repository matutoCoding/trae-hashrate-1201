import { create } from 'zustand'
import type { Venue, Member, PeriodicRule, Reservation, QuotaRecord, Transaction, GearRental, PreviewItem } from '@/types'
import { format, addDays, eachDayOfInterval, getDay, startOfMonth, endOfMonth } from 'date-fns'

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
}

function getCurrentYearMonth(): number {
  return parseInt(format(new Date(), 'yyyyMM'))
}

const DAY_NAMES: Record<string, string> = {
  '0': '周日', '1': '周一', '2': '周二', '3': '周三',
  '4': '周四', '5': '周五', '6': '周六',
}

const DAY_MAP: Record<number, string> = {
  0: '0', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6',
}

const SELF_PAY_PRICE = 50

const GEAR_TYPES = [
  { name: '头盔', price: 10 },
  { name: '护膝', price: 8 },
  { name: '护肘', price: 8 },
  { name: '护腕', price: 5 },
]

const initialVenues: Venue[] = [
  { id: 'v1', name: 'A区-初学者场', capacity: 30, status: 'active', openHours: '09:00-21:00' },
  { id: 'v2', name: 'B区-竞速场', capacity: 20, status: 'active', openHours: '10:00-22:00' },
  { id: 'v3', name: 'C区-花式场', capacity: 25, status: 'active', openHours: '09:00-20:00' },
]

const initialMembers: Member[] = [
  { id: 'm1', name: '张小明', phone: '13800001001', memberNo: 'RK2024001', monthlyQuota: 8 },
  { id: 'm2', name: '李思涵', phone: '13800001002', memberNo: 'RK2024002', monthlyQuota: 8 },
  { id: 'm3', name: '王大力', phone: '13800001003', memberNo: 'RK2024003', monthlyQuota: 12 },
  { id: 'm4', name: '赵心怡', phone: '13800001004', memberNo: 'RK2024004', monthlyQuota: 8 },
  { id: 'm5', name: '陈浩然', phone: '13800001005', memberNo: 'RK2024005', monthlyQuota: 10 },
]

const initialRules: PeriodicRule[] = [
  { id: 'pr1', memberId: 'm1', venueId: 'v1', dayOfWeek: '2', startTime: '14:00', endTime: '16:00', validFrom: '2026-06-01', validTo: '2026-08-31' },
  { id: 'pr2', memberId: 'm1', venueId: 'v1', dayOfWeek: '4', startTime: '14:00', endTime: '16:00', validFrom: '2026-06-01', validTo: '2026-08-31' },
  { id: 'pr3', memberId: 'm2', venueId: 'v2', dayOfWeek: '3', startTime: '10:00', endTime: '12:00', validFrom: '2026-06-01', validTo: '2026-08-31' },
  { id: 'pr4', memberId: 'm3', venueId: 'v3', dayOfWeek: '6', startTime: '15:00', endTime: '18:00', validFrom: '2026-06-01', validTo: '2026-08-31' },
  { id: 'pr5', memberId: 'm4', venueId: 'v1', dayOfWeek: '1', startTime: '09:00', endTime: '11:00', validFrom: '2026-06-01', validTo: '2026-08-31' },
  { id: 'pr6', memberId: 'm5', venueId: 'v2', dayOfWeek: '5', startTime: '16:00', endTime: '18:00', validFrom: '2026-06-01', validTo: '2026-08-31' },
]

function generateInitialReservations(): Reservation[] {
  const reservations: Reservation[] = []
  const today = new Date()
  const start = startOfMonth(today)
  const end = addDays(today, 14)

  for (const rule of initialRules) {
    const ruleStart = new Date(rule.validFrom)
    const ruleEnd = new Date(rule.validTo)
    const effectiveStart = start > ruleStart ? start : ruleStart
    const effectiveEnd = end < ruleEnd ? end : ruleEnd

    const days = eachDayOfInterval({ start: effectiveStart, end: effectiveEnd })
    for (const day of days) {
      if (DAY_MAP[getDay(day)] === rule.dayOfWeek) {
        const dateStr = format(day, 'yyyy-MM-dd')
        reservations.push({
          id: generateId() + reservations.length,
          memberId: rule.memberId,
          venueId: rule.venueId,
          timeSlotId: '',
          periodicRuleId: rule.id,
          date: dateStr,
          startTime: rule.startTime,
          endTime: rule.endTime,
          status: 'confirmed',
          paymentType: 'free',
          source: 'periodic',
        })
      }
    }
  }
  return reservations
}

function generateInitialQuotas(): QuotaRecord[] {
  const ym = getCurrentYearMonth()
  return initialMembers.map(m => ({
    id: generateId() + m.id,
    memberId: m.id,
    yearMonth: ym,
    totalQuota: m.monthlyQuota,
    usedQuota: Math.floor(Math.random() * m.monthlyQuota),
    remainQuota: 0,
  })).map(q => ({ ...q, remainQuota: q.totalQuota - q.usedQuota }))
}

function generateInitialTransactions(reservations: Reservation[]): Transaction[] {
  const txns: Transaction[] = []
  const pastReservations = reservations.filter(r => {
    const d = new Date(r.date)
    return d <= new Date() && r.status === 'confirmed'
  }).slice(0, 8)

  for (const r of pastReservations) {
    const member = initialMembers.find(m => m.id === r.memberId)
    const quota = generateInitialQuotas().find(q => q.memberId === r.memberId)
    const isFree = quota ? quota.usedQuota < quota.totalQuota : true
    const tx: Transaction = {
      id: generateId() + 'tx' + txns.length,
      memberId: r.memberId,
      reservationId: r.id,
      type: 'entry',
      amount: isFree ? 0 : SELF_PAY_PRICE,
      paymentType: isFree ? 'free' : 'self_pay',
      date: r.date,
    }

    if (Math.random() > 0.5) {
      const gears = GEAR_TYPES.filter(() => Math.random() > 0.4)
      tx.gearRentals = gears.map((g, i) => ({
        id: generateId() + 'g' + i,
        transactionId: tx.id,
        gearType: g.name,
        quantity: 1,
        unitPrice: g.price,
        returnStatus: Math.random() > 0.3 ? 'returned' as const : 'rented' as const,
      }))
      const gearTotal = tx.gearRentals.reduce((s, g) => s + g.unitPrice * g.quantity, 0)
      tx.amount += gearTotal
    }

    txns.push(tx)
  }
  return txns
}

const initReservations = generateInitialReservations()
const initQuotas = generateInitialQuotas()
const initTransactions = generateInitialTransactions(initReservations)

interface AppState {
  venues: Venue[]
  members: Member[]
  periodicRules: PeriodicRule[]
  reservations: Reservation[]
  quotaRecords: QuotaRecord[]
  transactions: Transaction[]

  addVenue: (venue: Omit<Venue, 'id'>) => void
  updateVenue: (id: string, data: Partial<Venue>) => void
  archiveVenue: (id: string) => void

  addMember: (member: Omit<Member, 'id'>) => void
  updateMember: (id: string, data: Partial<Member>) => void

  addPeriodicRule: (rule: Omit<PeriodicRule, 'id'>) => void
  updatePeriodicRule: (id: string, data: Partial<PeriodicRule>) => void
  deletePeriodicRule: (id: string) => void
  previewPeriodicGeneration: (ruleId: string, startDate: string, endDate: string) => PreviewItem[]
  confirmPeriodicGeneration: (items: PreviewItem[], ruleId: string) => void

  updateReservation: (id: string, data: Partial<Reservation>) => void
  cancelReservation: (id: string) => void

  checkIn: (reservationId: string, rentGear: string[]) => void
  adjustQuota: (memberId: string, newTotal: number) => void
  resetMonthlyQuotas: () => void

  returnGear: (gearRentalId: string, transactionId: string) => void
}

export const useStore = create<AppState>((set, get) => ({
  venues: initialVenues,
  members: initialMembers,
  periodicRules: initialRules,
  reservations: initReservations,
  quotaRecords: initQuotas,
  transactions: initTransactions,

  addVenue: (venue) => set(s => ({
    venues: [...s.venues, { ...venue, id: generateId() }]
  })),

  updateVenue: (id, data) => set(s => ({
    venues: s.venues.map(v => v.id === id ? { ...v, ...data } : v)
  })),

  archiveVenue: (id) => set(s => ({
    venues: s.venues.map(v => v.id === id ? { ...v, status: 'archived' as const } : v)
  })),

  addMember: (member) => {
    const newMember = { ...member, id: generateId() }
    const ym = getCurrentYearMonth()
    const quota: QuotaRecord = {
      id: generateId(),
      memberId: newMember.id,
      yearMonth: ym,
      totalQuota: member.monthlyQuota,
      usedQuota: 0,
      remainQuota: member.monthlyQuota,
    }
    set(s => ({
      members: [...s.members, newMember],
      quotaRecords: [...s.quotaRecords, quota],
    }))
  },

  updateMember: (id, data) => set(s => ({
    members: s.members.map(m => m.id === id ? { ...m, ...data } : m)
  })),

  addPeriodicRule: (rule) => set(s => ({
    periodicRules: [...s.periodicRules, { ...rule, id: generateId() }]
  })),

  updatePeriodicRule: (id, data) => set(s => ({
    periodicRules: s.periodicRules.map(r => r.id === id ? { ...r, ...data } : r)
  })),

  deletePeriodicRule: (id) => set(s => ({
    periodicRules: s.periodicRules.filter(r => r.id !== id)
  })),

  previewPeriodicGeneration: (ruleId, startDate, endDate) => {
    const state = get()
    const rule = state.periodicRules.find(r => r.id === ruleId)
    if (!rule) return []

    const member = state.members.find(m => m.id === rule.memberId)
    const venue = state.venues.find(v => v.id === rule.venueId)
    if (!member || !venue) return []

    const start = new Date(startDate)
    const end = new Date(endDate)
    const days = eachDayOfInterval({ start, end })

    const items: PreviewItem[] = []
    for (const day of days) {
      const dow = DAY_MAP[getDay(day)]
      if (dow === rule.dayOfWeek) {
        const dateStr = format(day, 'yyyy-MM-dd')
        const conflict = state.reservations.some(r =>
          r.memberId === rule.memberId &&
          r.date === dateStr &&
          r.status !== 'cancelled' &&
          !(r.endTime <= rule.startTime || r.startTime >= rule.endTime)
        )
        items.push({
          date: dateStr,
          dayOfWeek: DAY_NAMES[dow],
          startTime: rule.startTime,
          endTime: rule.endTime,
          venueId: rule.venueId,
          venueName: venue.name,
          memberId: rule.memberId,
          memberName: member.name,
          conflict,
          selected: !conflict,
        })
      }
    }
    return items
  },

  confirmPeriodicGeneration: (items, ruleId) => {
    const state = get()
    const selectedItems = items.filter(i => i.selected && !i.conflict)
    const newReservations: Reservation[] = selectedItems.map((item, idx) => ({
      id: generateId() + 'gen' + idx,
      memberId: item.memberId,
      venueId: item.venueId,
      timeSlotId: '',
      periodicRuleId: ruleId,
      date: item.date,
      startTime: item.startTime,
      endTime: item.endTime,
      status: 'confirmed',
      paymentType: 'free',
      source: 'periodic',
    }))
    set(s => ({
      reservations: [...s.reservations, ...newReservations],
    }))
  },

  updateReservation: (id, data) => set(s => ({
    reservations: s.reservations.map(r => r.id === id ? { ...r, ...data } : r)
  })),

  cancelReservation: (id) => set(s => ({
    reservations: s.reservations.map(r => r.id === id ? { ...r, status: 'cancelled' as const } : r)
  })),

  checkIn: (reservationId, rentGear) => {
    const state = get()
    const reservation = state.reservations.find(r => r.id === reservationId)
    if (!reservation) return

    const ym = getCurrentYearMonth()
    let quota = state.quotaRecords.find(q => q.memberId === reservation.memberId && q.yearMonth === ym)
    if (!quota) {
      const member = state.members.find(m => m.id === reservation.memberId)
      const totalQ = member?.monthlyQuota ?? 8
      quota = {
        id: generateId(),
        memberId: reservation.memberId,
        yearMonth: ym,
        totalQuota: totalQ,
        usedQuota: 0,
        remainQuota: totalQ,
      }
    }

    const isFree = quota.remainQuota > 0
    const entryAmount = isFree ? 0 : SELF_PAY_PRICE
    const txId = generateId() + 'tx'

    let gearRentals: GearRental[] | undefined
    let gearTotal = 0
    if (rentGear.length > 0) {
      gearRentals = rentGear.map((gt, i) => {
        const gearDef = GEAR_TYPES.find(g => g.name === gt)
        const price = gearDef?.price ?? 10
        gearTotal += price
        return {
          id: generateId() + 'g' + i,
          transactionId: txId,
          gearType: gt,
          quantity: 1,
          unitPrice: price,
          returnStatus: 'rented' as const,
        }
      })
    }

    const newTx: Transaction = {
      id: txId,
      memberId: reservation.memberId,
      reservationId,
      type: 'entry',
      amount: entryAmount + gearTotal,
      paymentType: isFree ? 'free' : 'self_pay',
      date: reservation.date,
      gearRentals,
    }

    set(s => {
      const updatedQuotas = s.quotaRecords.map(q =>
        q.id === quota!.id
          ? { ...q, usedQuota: q.usedQuota + (isFree ? 1 : 0), remainQuota: q.remainQuota - (isFree ? 1 : 0) }
          : q
      )
      if (!s.quotaRecords.find(q => q.id === quota!.id)) {
        updatedQuotas.push({ ...quota!, usedQuota: isFree ? 1 : 0, remainQuota: quota!.remainQuota - (isFree ? 1 : 0) })
      }
      return {
        reservations: s.reservations.map(r =>
          r.id === reservationId ? { ...r, status: 'completed' as const, paymentType: isFree ? 'free' as const : 'self_pay' as const } : r
        ),
        quotaRecords: updatedQuotas,
        transactions: [newTx, ...s.transactions],
      }
    })
  },

  adjustQuota: (memberId, newTotal) => set(s => {
    const ym = getCurrentYearMonth()
    return {
      quotaRecords: s.quotaRecords.map(q => {
        if (q.memberId === memberId && q.yearMonth === ym) {
          const used = q.usedQuota
          const remain = Math.max(0, newTotal - used)
          return { ...q, totalQuota: newTotal, remainQuota: remain }
        }
        return q
      }),
      members: s.members.map(m => m.id === memberId ? { ...m, monthlyQuota: newTotal } : m),
    }
  }),

  resetMonthlyQuotas: () => set(s => {
    const ym = getCurrentYearMonth()
    const newQuotas: QuotaRecord[] = s.members.map(m => {
      const existing = s.quotaRecords.find(q => q.memberId === m.id && q.yearMonth === ym)
      if (existing) return existing
      return {
        id: generateId() + m.id,
        memberId: m.id,
        yearMonth: ym,
        totalQuota: m.monthlyQuota,
        usedQuota: 0,
        remainQuota: m.monthlyQuota,
      }
    })
    return { quotaRecords: newQuotas }
  }),

  returnGear: (gearRentalId, transactionId) => set(s => ({
    transactions: s.transactions.map(t => {
      if (t.id !== transactionId || !t.gearRentals) return t
      return {
        ...t,
        gearRentals: t.gearRentals.map(g =>
          g.id === gearRentalId ? { ...g, returnStatus: 'returned' as const } : g
        ),
      }
    }),
  })),
}))

export { DAY_NAMES, DAY_MAP, SELF_PAY_PRICE, GEAR_TYPES }
