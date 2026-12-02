"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// leaderboard-card.tsx üçün yoldaş komponent (LUMIO üslubunda yazılıb)
interface LeaderboardRankingItem {
  userId: string
  rank: number
  userName: string
  byline?: string
  value: number
  /** false olanda siyahıda göstərilmir */
  displayed?: boolean
  /** İstəyə bağlı: istifadəçinin avatarı (LUMIO əlavəsi) */
  avatar?: React.ReactNode
}

interface LeaderboardRankingsProps extends React.HTMLAttributes<HTMLDivElement> {
  rankings: LeaderboardRankingItem[]
  currentUserId?: string
  showPagination?: boolean
  defaultPageSize?: number
}

const LeaderboardRankings = React.forwardRef<HTMLDivElement, LeaderboardRankingsProps>(
  ({ rankings, currentUserId, showPagination = false, defaultPageSize = 10, className, ...props }, ref) => {
    const rows = rankings.filter((r) => r.displayed !== false).sort((a, b) => a.rank - b.rank)
    const [page, setPage] = React.useState(0)
    const pages = Math.max(1, Math.ceil(rows.length / defaultPageSize))
    const visible = showPagination ? rows.slice(page * defaultPageSize, (page + 1) * defaultPageSize) : rows

    React.useEffect(() => {
      if (page > pages - 1) setPage(0)
    }, [page, pages])

    return (
      <div ref={ref} className={cn("space-y-2", className)} {...props}>
        <ol className="space-y-2">
          {visible.map((r) => {
            const me = r.userId === currentUserId
            return (
              <li
                key={r.userId}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5",
                  me ? "bg-muted ring-primary/40 ring-2" : "bg-background"
                )}
                aria-current={me ? "true" : undefined}
              >
                <span className="text-muted-foreground w-7 text-center font-bold tabular-nums">{r.rank}</span>
                {r.avatar}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{r.userName}</span>
                  {r.byline && <span className="text-muted-foreground block truncate text-xs font-semibold">{r.byline}</span>}
                </span>
                <span className="text-primary font-bold tabular-nums">{r.value.toLocaleString()}</span>
              </li>
            )
          })}
        </ol>

        {showPagination && pages > 1 && (
          <div className="flex items-center justify-between pt-2 text-sm font-bold">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="rounded-full border px-3 py-1 disabled:opacity-40"
            >
              ‹
            </button>
            <span className="text-muted-foreground">
              {page + 1} / {pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
              disabled={page >= pages - 1}
              className="rounded-full border px-3 py-1 disabled:opacity-40"
            >
              ›
            </button>
          </div>
        )}
      </div>
    )
  }
)

LeaderboardRankings.displayName = "LeaderboardRankings"

export { LeaderboardRankings }
export type { LeaderboardRankingItem, LeaderboardRankingsProps }
