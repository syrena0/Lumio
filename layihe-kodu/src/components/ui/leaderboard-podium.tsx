"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// leaderboard-card.tsx üçün yoldaş komponent (LUMIO üslubunda yazılıb)
interface LeaderboardRanking {
  userId: string
  userName: string
  rank: number
  value: number
  /** İstəyə bağlı: istifadəçinin avatarı (LUMIO əlavəsi) */
  avatar?: React.ReactNode
}

interface LeaderboardPodiumProps extends React.HTMLAttributes<HTMLDivElement> {
  rankings: LeaderboardRanking[]
}

const place: Record<number, { order: string; height: string; medal: string; tone: string }> = {
  1: { order: "order-2", height: "h-28 sm:h-32", medal: "🥇", tone: "from-sun to-sun-deep" },
  2: { order: "order-1", height: "h-20 sm:h-24", medal: "🥈", tone: "from-sky to-sky-deep" },
  3: { order: "order-3", height: "h-14 sm:h-16", medal: "🥉", tone: "from-rose to-rose-deep" },
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

const LeaderboardPodium = React.forwardRef<HTMLDivElement, LeaderboardPodiumProps>(
  ({ rankings, className, ...props }, ref) => {
    const top = [...rankings].sort((a, b) => a.rank - b.rank).slice(0, 3)
    if (top.length === 0) return null

    return (
      <div ref={ref} className={cn("flex items-end justify-center gap-2 sm:gap-4", className)} {...props}>
        {top.map((r) => {
          const p = place[r.rank] ?? place[3]
          return (
            <div key={r.userId} className={cn("flex w-24 flex-col items-center sm:w-32", p.order)}>
              {r.rank === 1 && <span className="-mb-1 text-2xl">👑</span>}
              <div className="mb-2">
                {r.avatar ?? (
                  <span className="bg-muted text-foreground flex h-14 w-14 items-center justify-center rounded-full font-bold">
                    {initials(r.userName)}
                  </span>
                )}
              </div>
              <span className="w-full truncate text-center text-sm font-bold">{r.userName}</span>
              <span className="text-muted-foreground text-xs font-bold">{r.value.toLocaleString()}</span>
              <div
                className={cn(
                  "mt-2 flex w-full items-start justify-center rounded-t-2xl bg-gradient-to-b pt-2 text-2xl shadow-sm",
                  p.height,
                  p.tone
                )}
              >
                {p.medal}
              </div>
            </div>
          )
        })}
      </div>
    )
  }
)

LeaderboardPodium.displayName = "LeaderboardPodium"

export { LeaderboardPodium }
export type { LeaderboardRanking, LeaderboardPodiumProps }
