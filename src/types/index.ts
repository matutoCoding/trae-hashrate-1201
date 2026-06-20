export interface Venue {
  id: string
  name: string
  capacity: number
  status: 'active' | 'archived'
  openHours: string
}

export interface TimeSlot {
  id: string
  venueId: string
  dayOfWeek: string
  startTime: string
  endTime: string
}

export interface Member {
  id: string
  name: string
  phone: string
  memberNo: string
  monthlyQuota: number
}

export interface PeriodicRule {
  id: string
  memberId: string
  venueId: string
  dayOfWeek: string
  startTime: string
  endTime: string
  validFrom: string
  validTo: string
}

export interface Reservation {
  id: string
  memberId: string
  venueId: string
  timeSlotId: string
  periodicRuleId: string
  date: string
  startTime: string
  endTime: string
  status: 'confirmed' | 'cancelled' | 'completed'
  paymentType: 'free' | 'self_pay'
  source: 'periodic' | 'manual'
}

export interface QuotaRecord {
  id: string
  memberId: string
  yearMonth: number
  totalQuota: number
  usedQuota: number
  remainQuota: number
}

export interface Transaction {
  id: string
  memberId: string
  reservationId: string
  type: 'entry' | 'gear_rental'
  amount: number
  paymentType: 'free' | 'self_pay'
  date: string
  gearRentals?: GearRental[]
}

export interface GearRental {
  id: string
  transactionId: string
  gearType: string
  quantity: number
  unitPrice: number
  returnStatus: 'rented' | 'returned'
}

export interface PreviewItem {
  date: string
  dayOfWeek: string
  startTime: string
  endTime: string
  venueId: string
  venueName: string
  memberId: string
  memberName: string
  conflict: boolean
  selected: boolean
}
