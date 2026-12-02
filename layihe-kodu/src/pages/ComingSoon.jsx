import { Button } from "@/components/kit";
import { Star } from "@/components/Decor";

export default function ComingSoon({ title }) {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <Star className="w-16 animate-twinkle" />
      <h1 className="mt-6 text-4xl font-bold">{title}</h1>
      <p className="mt-3 text-lg text-ink-soft">Bu bölmə hələ hazırlanır. Leo ilə Mia tezliklə burada olacaq!</p>
      <Button href="#/" className="mt-8">Ana səhifəyə qayıt</Button>
    </section>
  );
}
