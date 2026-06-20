import { motion } from 'framer-motion'

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  color: 'purple' | 'blue' | 'green' | 'amber'
  delay?: number
}

const colorMap = {
  purple: { bg: 'bg-neon-purple/10', border: 'border-neon-purple/20', text: 'text-neon-purple', shadow: 'shadow-neon-purple/10' },
  blue: { bg: 'bg-neon-blue/10', border: 'border-neon-blue/20', text: 'text-neon-blue', shadow: 'shadow-neon-blue/10' },
  green: { bg: 'bg-neon-green/10', border: 'border-neon-green/20', text: 'text-neon-green', shadow: 'shadow-neon-green/10' },
  amber: { bg: 'bg-neon-amber/10', border: 'border-neon-amber/20', text: 'text-neon-amber', shadow: 'shadow-neon-amber/10' },
}

export default function StatCard({ label, value, icon, color, delay = 0 }: StatCardProps) {
  const c = colorMap[color]
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={`${c.bg} ${c.border} border rounded-xl p-5 shadow-lg ${c.shadow} transition-all duration-300 hover:scale-[1.02]`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-slate-400">{label}</span>
        <span className={c.text}>{icon}</span>
      </div>
      <div className={`font-display text-2xl font-bold ${c.text}`}>{value}</div>
    </motion.div>
  )
}
