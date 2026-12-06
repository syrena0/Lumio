import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { speak } from "@/lib/speech";
import { CharacterAvatar } from "@/components/kit";
import Avatar from "@/components/Avatar";
import { cn } from "@/lib/utils";
import { askLeo, aiReady, MAX_INPUT } from "@/lib/leo";

const suggestions = [
  "“Hallo” nə deməkdir?",
  "“Təşəkkür edirəm” almanca necə deyilir?",
  "der, die, das nədir?",
  "Almanca özümü necə təqdim edim?",
];
// Uzun mətn üçün hazır tapşırıqlar
const textActions = ["Bu mətni tərcümə et", "Səhvlərimi düzəlt", "Qısa xülasə et", "Çətin sözləri izah et"];

// **qalın** mətni alman sözü kimi göstərir, üzərinə basanda səslənir
function Rich({ text }) {
  return text.split("\n").filter((l, i, arr) => l.trim() || (i > 0 && arr[i - 1].trim())).map((line, li) => {
    const bullet = /^\s*[-•*]\s+/.test(line);
    const body = line.replace(/^\s*[-•*]\s+/, "");
    return (
    <p key={li} className={cn(li > 0 && "mt-2", bullet && "relative pl-5", !line.trim() && "h-1")}>
      {bullet && <span className="absolute left-1 top-[0.6em] h-1.5 w-1.5 rounded-full bg-lilac-deep" />}
      {body.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") ? (
          <button key={i} onClick={() => speak(part.slice(2, -2))} className="rounded-md bg-sky-soft px-1 font-bold text-sky-deep hover:bg-sky/40" title="Dinlə">
            {part.slice(2, -2)} 🔊
          </button>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
    );
  });
}

export default function AskAI() {
  const { user } = useStore();
  const [messages, setMessages] = useState([
    { role: "assistant", content: `Hallo, ${user.profile.name}! 👋 Mən Leoyam. Almanca nə öyrənmək istəyirsən? Söz, tələffüz, cümlə — nə soruşsan, kömək edərəm!` },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(null); // AI qoşuludurmu
  const end = useRef(null);
  const ctrl = useRef(null);

  useEffect(() => {
    aiReady().then(setReady);
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  const send = async (text) => {
    const q = text.trim().slice(0, MAX_INPUT);
    if (!q || busy) return;
    const next = [...messages, { role: "user", content: q }];
    setMessages([...next, { role: "assistant", content: "", pending: true }]);
    setInput("");
    setBusy(true);
    ctrl.current = new AbortController();
    const show = (t) => setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: t, pending: true }]);
    let res;
    try {
      res = await askLeo(next.slice(1), { onText: show, signal: ctrl.current.signal });
    } catch {
      res = { text: "Bağışla, cavab gəlmədi. Bir də soruş!" };
    }
    const note = res.truncated ? "\n\n(Cavab çox uzun oldu, sonu qısaldıldı. “Davam et” yaz.)" : "";
    setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: (res.text || "Bağışla, cavab gəlmədi.") + note, source: res.source }]);
    setBusy(false);
  };
  const stop = () => ctrl.current?.abort();
  const long = input.length > 120;

  return (
    <section className="mx-auto flex max-w-3xl flex-col px-4 py-8 sm:px-6" style={{ minHeight: "calc(100vh - 5rem)" }}>
      <div className="flex items-center gap-4 rounded-[2rem] bg-white/95 p-5 shadow-soft">
        <CharacterAvatar who="leo" className="h-16 w-16 ring-4" />
        <div>
          <h1 className="text-2xl font-bold text-sky-deep sm:text-3xl">Leodan soruş</h1>
          <p className="text-ink-soft">Nə sualın varsa yaz və ya uzun mətn yapışdır: tərcümə edər, səhvləri düzəldər, izah edər. Mavi sözlərə bas, dinlə!</p>
        </div>
        {ready !== null && (
          <span className={cn("ml-auto hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold sm:flex", ready ? "bg-mint-soft text-mint-deep" : "bg-sun-soft text-sun-deep")}>
            <span className={cn("h-2 w-2 rounded-full", ready ? "bg-mint-deep" : "bg-sun-deep")} />
            {ready ? "AI qoşulub" : "Oflayn rejim"}
          </span>
        )}
      </div>

      <div className="mt-6 flex-1 space-y-4 rounded-[2rem] bg-white/70 p-4 shadow-soft backdrop-blur-sm sm:p-5">
        {messages.map((m, i) =>
          m.role === "assistant" ? (
            <div key={i} className="flex animate-pop-in items-end gap-3">
              <CharacterAvatar who="leo" className="h-10 w-10 ring-2" />
              <div className="max-w-[85%] rounded-3xl rounded-bl-md bg-white px-5 py-3 leading-relaxed shadow-soft">
                {m.content ? (
                  <Rich text={m.content} />
                ) : (
                  <span className="flex gap-1 py-1.5" aria-label="Leo düşünür">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-2.5 w-2.5 animate-bounce rounded-full bg-sky" style={{ animationDelay: `${d * 0.15}s` }} />
                    ))}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div key={i} className="flex animate-pop-in flex-row-reverse items-end gap-3">
              <Avatar size={40} />
              <div className="max-h-72 max-w-[85%] overflow-y-auto whitespace-pre-wrap rounded-3xl rounded-br-md bg-lilac-deep px-5 py-3 font-semibold text-white">{m.content}</div>
            </div>
          )
        )}
        <div ref={end} />
      </div>

      {messages.length < 3 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button key={s} onClick={() => send(s)} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-lilac-deep ring-2 ring-lilac/30 transition hover:bg-lilac-soft">
              {s}
            </button>
          ))}
        </div>
      )}

      {long && !busy && (
        <div className="mt-4 flex flex-wrap gap-2">
          {textActions.map((a) => (
            <button key={a} onClick={() => send(`${a}:\n\n${input}`)} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-lilac-deep ring-2 ring-lilac/30 transition hover:bg-lilac-soft">
              {a}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="sticky bottom-24 mt-4 rounded-[1.75rem] bg-white p-2 shadow-soft ring-1 ring-lilac/20 lg:bottom-4"
      >
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, MAX_INPUT))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={long ? 5 : 1}
            placeholder="Sualını yaz və ya mətn yapışdır…"
            className="max-h-60 min-h-12 min-w-0 flex-1 resize-none rounded-2xl bg-transparent px-4 py-3 font-semibold outline-none placeholder:text-ink-soft/60"
          />
          {busy ? (
            <button type="button" onClick={stop} className="rounded-full bg-rose-soft px-5 py-3 font-display font-semibold text-rose-deep">Dayan</button>
          ) : (
            <button disabled={!input.trim()} className="rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white transition disabled:opacity-50">
              Göndər
            </button>
          )}
        </div>
        {input.length > 300 && <p className="px-4 pb-1 text-right text-xs font-bold text-ink-soft">{input.length} / {MAX_INPUT}</p>}
      </form>
    </section>
  );
}
