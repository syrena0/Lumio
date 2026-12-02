import { useState } from "react";
import { addWord, display, useVocabulary } from "@/lib/vocab";
import { topics } from "@/data/topics";
import { useToast } from "@/components/toast/ToastProvider";
import WordCounter from "@/components/WordCounter";

const empty = { de: "", article: "", az: "", emoji: "", say: "", topic: "a1-1", exDe: "", exAz: "" };

// Müəllim paneli (demo): söz bazasına yeni söz əlavə etmək
export default function Admin() {
  const toast = useToast();
  const { words } = useVocabulary();
  const [f, setF] = useState(empty);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    try {
      const w = addWord(f);
      toast.success(`“${display(w)}” bazaya əlavə olundu`, { description: "Söz sayğacı avtomatik yeniləndi." });
      setF(empty);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const input = "w-full rounded-2xl border-2 border-lilac/30 bg-cream px-4 py-3 font-semibold outline-none focus:border-lilac-deep focus:bg-white";

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-lilac-deep sm:text-4xl">Müəllim paneli</h1>
      <p className="mt-1 text-ink-soft">Söz bazasına yeni söz əlavə edin. Eyni söz ikinci dəfə əlavə olunmur.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_18rem]">
        <form onSubmit={submit} className="grid gap-4 rounded-[2rem] bg-white p-6 shadow-soft sm:grid-cols-2">
          <label className="sm:col-span-1">
            <span className="mb-1 block text-sm font-bold">Alman sözü *</span>
            <input required value={f.de} onChange={set("de")} placeholder="Hund" className={input} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold">Artikl (isimdirsə)</span>
            <select value={f.article} onChange={set("article")} className={input}>
              <option value="">— yoxdur —</option>
              <option value="der">der</option>
              <option value="die">die</option>
              <option value="das">das</option>
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold">Azərbaycanca *</span>
            <input required value={f.az} onChange={set("az")} placeholder="it" className={input} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold">Tələffüz</span>
            <input value={f.say} onChange={set("say")} placeholder="hunt" className={input} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold">Emoji / şəkil</span>
            <input value={f.emoji} onChange={set("emoji")} placeholder="🐶" className={input} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold">Mövzu</span>
            <select value={f.topic} onChange={set("topic")} className={input}>
              {topics.map((t) => <option key={t.id} value={t.id}>{t.code} · {t.title}</option>)}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold">Nümunə cümlə (almanca)</span>
            <input value={f.exDe} onChange={set("exDe")} placeholder="Der Hund spielt." className={input} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold">Nümunənin tərcüməsi</span>
            <input value={f.exAz} onChange={set("exAz")} placeholder="İt oynayır." className={input} />
          </label>
          <button className="rounded-full bg-lilac-deep py-3.5 font-display text-lg font-semibold text-white shadow-pop sm:col-span-2">+ Sözü əlavə et</button>
        </form>

        <aside className="flex flex-col items-center justify-center rounded-[2rem] bg-white p-6 shadow-soft">
          <WordCounter />
          <p className="mt-4 text-center text-sm text-ink-soft">Son əlavə: <b>{words.at(-1)?.label ?? "—"}</b></p>
        </aside>
      </div>
    </section>
  );
}
