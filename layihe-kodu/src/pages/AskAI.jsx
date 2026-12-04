import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { words } from "@/data/words";
import { speak } from "@/lib/speech";
import { CharacterAvatar } from "@/components/kit";
import Avatar from "@/components/Avatar";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/toast/ToastProvider";

const suggestions = [
  "“Hallo” nə deməkdir?",
  "“Təşəkkür edirəm” almanca necə deyilir?",
  "der, die, das nədir?",
  "Almanca özümü necə təqdim edim?",
];

// AI qoşulmayanda lüğətdən cavab
function localAnswer(q) {
  const t = q.toLowerCase();
  const w = words.find((x) => t.includes(x.de.replace(" …", "").toLowerCase()) || t.includes(x.az.split(" /")[0].toLowerCase()));
  if (!w) return null;
  return `**${w.de}** (${w.say}) — Azərbaycan dilində “${w.az}” deməkdir ${w.emoji}\n\nİndi sən de: **${w.de}**!`;
}

// **qalın** mətni alman sözü kimi göstərir, üzərinə basanda səslənir
function Rich({ text }) {
  return text.split("\n").map((line, li) => (
    <p key={li} className={cn(li > 0 && "mt-2")}>
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") ? (
          <button key={i} onClick={() => speak(part.slice(2, -2))} className="rounded-md bg-sky-soft px-1 font-bold text-sky-deep hover:bg-sky/40" title="Dinlə">
            {part.slice(2, -2)} 🔊
          </button>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
  ));
}

export default function AskAI() {
  const { user } = useStore();
  const [messages, setMessages] = useState([
    { role: "assistant", content: `Hallo, ${user.profile.name}! 👋 Mən Leoyam. Almanca nə öyrənmək istəyirsən? Söz, tələffüz, cümlə — nə soruşsan, kömək edərəm!` },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  const toast = useToast();
  const warnedAi = useRef(false);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  const send = async (text) => {
    const q = text.trim();
    if (!q || busy) return;
    const next = [...messages, { role: "user", content: q }];
    setMessages(next);
    setInput("");
    setBusy(true);
    let answer;
    try {
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next.slice(1) }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      answer = data.answer;
    } catch {
      if (!warnedAi.current) {
        warnedAi.current = true;
        toast.error("AI ilə əlaqə qurulmadı", { description: "Leo hələlik lüğətdən cavab verir." });
      }
      answer =
        localAnswer(q) ??
        "Hmm, bu suala hələ cavab verə bilmirəm 🙈 Hələlik öyrəndiyimiz sözləri soruşa bilərsən, məsələn: “Danke nə deməkdir?”";
    }
    setMessages((m) => [...m, { role: "assistant", content: answer }]);
    setBusy(false);
  };

  return (
    <section className="mx-auto flex max-w-3xl flex-col px-4 py-8 sm:px-6" style={{ minHeight: "calc(100vh - 5rem)" }}>
      <div className="flex items-center gap-4 rounded-[2rem] bg-white/95 p-5 shadow-soft">
        <CharacterAvatar who="leo" className="h-16 w-16 ring-4" />
        <div>
          <h1 className="text-2xl font-bold text-sky-deep sm:text-3xl">Leodan soruş</h1>
          <p className="text-ink-soft">Almanca ilə bağlı nə sualın varsa, yaz. Mavi sözlərə bassan, onları dinləyə bilərsən!</p>
        </div>
      </div>

      <div className="mt-6 flex-1 space-y-4 rounded-[2rem] bg-white/70 p-4 shadow-soft backdrop-blur-sm sm:p-5">
        {messages.map((m, i) =>
          m.role === "assistant" ? (
            <div key={i} className="flex animate-pop-in items-end gap-3">
              <CharacterAvatar who="leo" className="h-10 w-10 ring-2" />
              <div className="max-w-[80%] rounded-3xl rounded-bl-md bg-white px-5 py-3 leading-relaxed shadow-soft">
                <Rich text={m.content} />
              </div>
            </div>
          ) : (
            <div key={i} className="flex animate-pop-in flex-row-reverse items-end gap-3">
              <Avatar size={40} />
              <div className="max-w-[80%] rounded-3xl rounded-br-md bg-lilac-deep px-5 py-3 font-semibold text-white">{m.content}</div>
            </div>
          )
        )}
        {busy && (
          <div className="flex items-end gap-3">
            <CharacterAvatar who="leo" className="h-10 w-10 ring-2" />
            <div className="rounded-3xl rounded-bl-md bg-white px-5 py-4 shadow-soft">
              <span className="flex gap-1">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-2.5 w-2.5 animate-bounce rounded-full bg-sky" style={{ animationDelay: `${d * 0.15}s` }} />
                ))}
              </span>
            </div>
          </div>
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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="sticky bottom-4 mt-4 flex gap-2 rounded-full bg-white p-2 shadow-soft ring-1 ring-lilac/20"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={300}
          placeholder="Sualını yaz…"
          className="min-w-0 flex-1 rounded-full bg-transparent px-4 font-semibold outline-none placeholder:text-ink-soft/60"
        />
        <button disabled={busy || !input.trim()} className="rounded-full bg-lilac-deep px-6 py-3 font-display font-semibold text-white transition disabled:opacity-50">
          Göndər
        </button>
      </form>
    </section>
  );
}
