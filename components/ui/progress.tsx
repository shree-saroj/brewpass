import * as React from "react"

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
}

function Progress({ className, value = 0, ...props }: ProgressProps) {
  return (
    <div
      className={`relative h-2.5 w-full overflow-hidden rounded-full bg-[#0A0A0A] ${className}`}
      {...props}
    >
      <div
        className="h-full bg-gradient-to-r from-[#8B6F47] via-[#B8935E] to-[#D4A574] transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

export { Progress }
