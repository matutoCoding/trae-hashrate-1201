import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, MapPin, CalendarClock, Coins, Receipt, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: '总览' },
  { to: '/venues', icon: MapPin, label: '场地排期' },
  { to: '/periodic', icon: CalendarClock, label: '周期生成' },
  { to: '/quota', icon: Coins, label: '额度管控' },
  { to: '/transactions', icon: Receipt, label: '消费明细' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  return (
    <aside
      className={cn(
        'h-screen bg-dark-800 border-r border-dark-700/50 flex flex-col transition-all duration-300 relative',
        collapsed ? 'w-[68px]' : 'w-[220px]'
      )}
    >
      <div className="h-16 flex items-center px-4 border-b border-dark-700/50">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-purple to-neon-blue flex items-center justify-center flex-shrink-0">
            <span className="font-display text-xs font-bold text-ice">RR</span>
          </div>
          {!collapsed && (
            <span className="font-display text-sm font-semibold text-ice whitespace-nowrap animate-fade-in">
              RollRink
            </span>
          )}
        </div>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = item.to === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.to)
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-neon-purple/15 text-neon-purple shadow-neon-purple/20 shadow-sm'
                  : 'text-slate-400 hover:text-ice hover:bg-dark-700/50'
              )}
            >
              <item.icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'drop-shadow-[0_0_6px_rgba(139,92,246,0.6)]')} />
              {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-dark-700 border border-dark-600 rounded-full flex items-center justify-center text-slate-400 hover:text-ice hover:bg-dark-600 transition-colors z-10"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </aside>
  )
}
