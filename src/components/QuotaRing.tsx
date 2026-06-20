interface QuotaRingProps {
  used: number
  total: number
  size?: number
  strokeWidth?: number
  color?: string
  bgColor?: string
}

export default function QuotaRing({
  used,
  total,
  size = 48,
  strokeWidth = 4,
  color = '#8B5CF6',
  bgColor = '#334155',
}: QuotaRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const ratio = total > 0 ? used / total : 0
  const offset = circumference - ratio * circumference
  const isExceeded = used >= total

  const displayColor = isExceeded ? '#F59E0B' : color

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={displayColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700"
          style={{
            filter: isExceeded ? 'drop-shadow(0 0 4px rgba(245, 158, 11, 0.5))' : 'drop-shadow(0 0 4px rgba(139, 92, 246, 0.4))',
          }}
        />
      </svg>
      <span
        className="absolute text-[10px] font-bold"
        style={{ color: displayColor }}
      >
        {total - used}
      </span>
    </div>
  )
}
