import { useCallback, useEffect, useMemo, useState } from "react";
import { rpc, getSession } from "@/lib/supa";
import { useStore } from "@/lib/store";
import Avatar from "@/components/Avatar";
import { cn } from "@/lib/utils";

const fmt = (t) => (t ? new Date(t).toLocaleString("az-AZ", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
const ago = (t) => {
  if (!t) return "—";
  const m = Math.round((Date.now() - new Date(t)) / 60000);
  if (m < 2) return "indi saytda";
  if (m < 60) return `${m} dəq əvvəl`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} saat əvvəl`;
  return `${Math.round(h / 24)} gün əvvəl`;
};
const best = (a) => Math.max(0, ...["sprint", "memory", "pairs", "speak"].map((k) => Number(a?.[k]) || 0));

function Stat({ label, value, tone }) {
  return (
    <div className={cn("rounded-3xl p-5 shadow-soft", tone)}>
      <p className="text-sm font-bold text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold">{value}</p>
    </div>
  );
}

// Qeydiyyatdan keçən bütün istifadəçilər (yalnız admin görür; parollar heç vaxt göstərilmir)
export default function UsersAdmin() {
  const { email } = useStore();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  const load = useCallback(() => {
    const s = getSession(email);
    if (!s) return;
    setError("");
    rpc("lumio_admin_users", { p_token: s.token })
      .then((r) => setRows(Array.isArray(r) ? r : []))
      .catch((e) => setError(e.message));
  }, [email]);
  useEffect(load, [load]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (rows ?? []).filter((r) => !t || r.email.includes(t) || (r.name ?? "").toLowerCase().includes(t));
  }, [rows, q]);

  const exportCsv = () => {
    const head = ["E-poçt", "Uşağın adı", "Personaj", "Qeydiyyat", "Son giriş", "Ulduz", "Söz", "Dərs", "Aktiv gün", "Dost", "Ən yaxşı yarış xalı"];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const body = (rows ?? []).map((r) => [r.email, r.name, r.character, fmt(r.created_at), fmt(r.seen_at), r.stars, r.words, r.lessons, r.days, r.friends, best(r.arena)].map(esc).join(","));
    const blob = new Blob(["\ufeff" + [head.map(esc).join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `lumio-istifadeciler-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  if (error) return <p className="rounded-2xl bg-rose-soft p-4 font-bold text-rose-deep">{error}</p>;
  if (!rows) return <p className="font-bold text-ink-soft">Yüklənir…</p>;

  const week = rows.filter((r) => r.seen_at && Date.now() - new Date(r.seen_at) < 7 * 864e5).length;
  const today = rows.filter((r) => r.created_at && new Date(r.created_at).toDateString() === new Date().toDateString()).length;

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Qeydiyyatdan keçən" value={rows.length} tone="bg-white" />
        <Stat label="Bu gün yeni" value={today} tone="bg-mint-soft" />
        <Stat label="Son 7 gündə aktiv" value={week} tone="bg-sky-soft" />
        <Stat label="Cəmi öyrənilən söz" value={rows.reduce((s, r) => s + (r.words || 0), 0)} tone="bg-sun-soft" />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="E-poçt və ya ad ilə axtar…" className="min-w-0 flex-1 rounded-full bg-white px-5 py-3 font-semibold shadow-soft outline-none ring-2 ring-transparent focus:ring-lilac-deep" />
        <button onClick={load} className="rounded-full bg-white px-5 py-3 font-bold text-lilac-deep shadow-soft">Yenilə</button>
        <button onClick={exportCsv} className="rounded-full bg-lilac-deep px-5 py-3 font-bold text-white shadow-pop">Excel üçün yüklə (CSV)</button>
      </div>

      {/* Kompüter: cədvəl */}
      <div className="mt-6 hidden overflow-x-auto rounded-[2rem] bg-white shadow-soft md:block">
        <table className="w-full min-w-[56rem] text-left">
          <thead className="bg-cream text-sm font-extrabold text-ink-soft">
            <tr>
              {["Uşaq", "Valideynin e-poçtu", "Qeydiyyat", "Son giriş", "Ulduz", "Söz", "Dərs", "Dost", "Yarış"].map((h) => (
                <th key={h} className="px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id} className="border-t border-lilac/15">
                <td className="px-4 py-3">
                  <span className="flex items-center gap-3">
                    <Avatar size={40} character={r.character} equipped={{}} />
                    <span className="font-bold">{r.name ?? <span className="text-ink-soft">(profil yoxdur)</span>}</span>
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold">{r.email}</td>
                <td className="px-4 py-3 text-sm text-ink-soft">{fmt(r.created_at)}</td>
                <td className="px-4 py-3 text-sm font-semibold">{ago(r.seen_at)}</td>
                <td className="px-4 py-3 font-bold tabular-nums">{r.stars}</td>
                <td className="px-4 py-3 tabular-nums">{r.words}</td>
                <td className="px-4 py-3 tabular-nums">{r.lessons}</td>
                <td className="px-4 py-3 tabular-nums">{r.friends}</td>
                <td className="px-4 py-3 tabular-nums">{best(r.arena)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Telefon: kartlar */}
      <ul className="mt-6 space-y-3 md:hidden">
        {list.map((r) => (
          <li key={r.id} className="rounded-3xl bg-white p-4 shadow-soft">
            <div className="flex items-center gap-3">
              <Avatar size={44} character={r.character} equipped={{}} />
              <div className="min-w-0">
                <p className="font-bold">{r.name ?? "(profil yoxdur)"}</p>
                <p className="truncate text-sm font-semibold text-ink-soft">{r.email}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-ink-soft">Qeydiyyat: {fmt(r.created_at)} · Son giriş: {ago(r.seen_at)}</p>
            <p className="mt-1 text-sm font-bold">{r.stars} ulduz · {r.words} söz · {r.lessons} dərs · {r.friends} dost</p>
          </li>
        ))}
      </ul>
      {!list.length && <p className="mt-6 text-center font-bold text-ink-soft">Heç kim tapılmadı.</p>}
      <p className="mt-4 text-sm text-ink-soft">Parollar şifrələnmiş saxlanılır və burada göstərilmir.</p>
    </div>
  );
}
