import Link from "next/link";
import { buildPlanWhatsAppLink } from "@/lib/whatsapp";

const PLANS = [
  {
    id: "mensal",
    title: "Plano Mensal",
    price: "R$ 15",
    cadence: "/mês",
    description: "Perfeito para dar os primeiros passos e explorar tudo.",
    highlights: [
      "Acesso completo a todas as categorias",
      "Bíblia em 13 traduções",
      "Favoritos, histórico e Sermonário",
      "Renovação mensal",
      "Logos IA para apoiar seus estudos",
    ],
    buttonLabel: "Começar no mensal",
    whatsappLabel: "Mensal - R$ 15 por mês",
  },
  {
    id: "anual",
    title: "Plano Anual",
    price: "R$ 140",
    cadence: "/ano",
    description: "Para quem leva a rotina de estudos a sério e quer economizar",
    highlights: [
      "Tudo do plano mensal",
      "Acesso ilimitado a toda a biblioteca e categorias",
      "Bíblia em 13 traduções, Sermonário e Logos IA liberados",
      "12 meses de acesso contínuo (você ganha quase 3 meses grátis)",
    ],
    monthlyEquivalent: "Equivale a R$ 11,67/mês",
    savingsLabel: "Você economiza R$ 40 no ano",
    buttonLabel: "Garantir desconto anual",
    whatsappLabel: "Anual - R$ 140 por ano",
    featured: true,
  },
];

const FAQ = [
  {
    question: "Como funciona a assinatura?",
    answer:
      "É bem simples: você escolhe o plano acima e cai direto no nosso WhatsApp. Por lá, enviamos o link de pagamento e liberamos seu login na mesma hora.",
  },
  {
    question: "O que está incluso?",
    answer:
      "Tudo o que você precisa para preparar mensagens e aprofundar sua leitura: uma biblioteca teológica completa que conta com a Bíblia em mais de 13 traduções, além de Devocionais, Sermonário, e a Logos IA para auxiliar seus estudos.",
  },
  {
    question: "Quais formas de pagamento são aceitas?",
    answer:
      "Aceitamos Pix e cartão de crédito. Assim que você chamar no WhatsApp, enviamos a opção que ficar melhor para você.",
  },
  {
    question: "Posso cancelar quando quiser?",
    answer:
      "Com certeza. Não temos letras miúdas nem fidelidade forçada — se quiser cancelar ou pausar sua renovação, é só mandar uma mensagem para a nossa equipe.",
  },
  {
    question: "Preciso baixar algum aplicativo?",
    answer:
      "Nada de ocupar memória do seu celular. O Acervo Logos roda direto no navegador, tanto no celular quanto no computador ou tablet.",
  },
  {
    question: "Ainda tenho dúvida. Como falo com vocês?",
    answer: "É só clicar em um dos planos acima ou chamar a gente no WhatsApp. Respondemos rapidinho para tirar qualquer dúvida antes de você assinar.",
  },
];

export default function PlanosPage() {
  return (
    <main className="min-h-screen bg-[#05060a] px-4 py-10 text-white md:px-6 md:py-14">
      <div className="mx-auto max-w-5xl">
        <section className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-amber-400">Assinaturas</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            Um acervo inteiro pelo preço de um lanche por mês.
          </h1>
          <p className="mt-5 text-sm leading-7 text-zinc-300 md:text-base md:leading-8">
            Comece no mensal para explorar no seu ritmo ou garanta o anual com desconto. Em qualquer escolha, você libera tudo na hora: Bíblia, materiais em PDF, Sermonário e a Logos IA.
          </p>
        </section>

        <section className="mt-12 grid gap-5 lg:grid-cols-2">
          {PLANS.map((plan) => (
            <article key={plan.id} className={`relative flex h-full flex-col rounded-[32px] border p-6 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.7)] md:p-8 ${plan.featured ? "border-amber-300/30 bg-[linear-gradient(180deg,rgba(245,158,11,0.16),rgba(255,255,255,0.04))]" : "border-white/10 bg-white/[0.02]"}`}>
              {plan.featured ? <span className="absolute right-5 top-5 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-black">Melhor custo</span> : null}
              <h2 className="mt-4 text-center text-2xl font-bold">{plan.title}</h2>
              <p className="mt-2 text-center text-sm leading-7 text-zinc-300">{plan.description}</p>
              <div className="mt-7 flex items-end justify-center gap-2">
                <span className="text-4xl font-bold tracking-tight">{plan.price}</span>
                <span className="pb-1 text-sm text-zinc-400">{plan.cadence}</span>
              </div>
              {plan.monthlyEquivalent ? <div className="mt-4 flex flex-col items-center gap-2">
                <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-center text-xs font-semibold text-amber-200">{plan.monthlyEquivalent}</span>
                <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1 text-center text-xs font-semibold text-emerald-200">{plan.savingsLabel}</span>
              </div> : null}
              <ul className="mt-8 flex-1 space-y-3">
                {plan.highlights.map((item) => <li key={item} className="flex items-start gap-3 text-sm leading-6 text-zinc-200"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-amber-300" />{item}</li>)}
              </ul>
              <a href={buildPlanWhatsAppLink(plan.whatsappLabel)} target="_blank" rel="noreferrer" className={`mx-auto mt-8 inline-flex min-h-[50px] w-full max-w-[320px] items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition ${plan.featured ? "bg-amber-400 text-black hover:bg-amber-300" : "border border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.08]"}`}>
                {plan.buttonLabel}
              </a>
            </article>
          ))}
        </section>

        <p className="mt-8 text-center text-sm leading-7 text-zinc-400">
          Atendimento humano e rápido: ao escolher seu plano, a gente finaliza seu acesso direto pelo WhatsApp.
        </p>

        <section className="mt-16">
          <h2 className="text-center text-2xl font-bold md:text-3xl">Perguntas frequentes</h2>
          <div className="mx-auto mt-6 max-w-3xl space-y-3">
            {FAQ.map((item) => <details key={item.question} className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <summary className="cursor-pointer list-none font-semibold text-white">{item.question}<span className="float-right text-amber-300 transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm leading-7 text-zinc-300">{item.answer}</p>
            </details>)}
          </div>
        </section>

        <section className="mt-10 text-center">
          <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/login" className="inline-flex min-h-[46px] w-full max-w-[260px] items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.07]">Ir para login</Link>
            <Link href="/" className="inline-flex min-h-[46px] w-full max-w-[260px] items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.07]">Voltar para a home</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
