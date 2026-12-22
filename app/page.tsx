import { Optimiser } from "@/components/Optimiser";
import { PRICES_CHECKED_ON } from "@/lib/catalog";

const FAQ = [
  {
    q: "Is my data stored?",
    a: "Your description is sent to an AI model hosted by Groq to fill in the form, and we do not store it. The form is saved only in your browser. If you create a link or enter your email, we store the models, volumes and results. Your email and company are kept separately and never appear on the public page.",
  },
  {
    q: "How accurate is this?",
    a: `The arithmetic is exact for the numbers you enter, using official list prices checked on ${PRICES_CHECKED_ON}. The savings are an estimate: a new model may use more tokens for the same job, and benchmarks cannot tell you how it handles your prompts. Test before you switch.`,
  },
  {
    q: "Does AI decide the recommendation?",
    a: "No. AI only turns your description into form fields. Prices, quality tiers and savings are ordinary code, so the same inputs always give the same answer.",
  },
  {
    q: "What if quality matters more than cost?",
    a: "Choose “Must stay frontier” and we will only suggest models in the top tier for your task. You will still see what caching and batch pricing save.",
  },
  {
    q: "Why is Meterline giving this away?",
    a: "Meterline sells discounted LLM capacity. If your savings are large, we offer a call. If your setup is already efficient, we tell you that instead.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6">
      <div className="py-8 sm:py-12">
        <h1 className="max-w-3xl text-4xl font-extrabold sm:text-6xl">You’re probably overpaying for your LLM.</h1>
        <p className="mt-4 max-w-2xl text-lg sm:text-xl">
          Describe what you run. See which cheaper models, caching and batch prices would do the same job, and what you’d save.
        </p>
      </div>

      <Optimiser />

      <section className="py-14">
        <h2 className="text-3xl font-bold">Questions</h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {FAQ.map(({ q, a }) => (
            <div key={q}>
              <dt className="text-lg font-semibold">{q}</dt>
              <dd className="mt-1 text-muted">{a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
