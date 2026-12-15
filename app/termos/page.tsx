import Link from "next/link";

export default function TermosPage() {
  return (
    <main className="min-h-screen bg-[#05060a] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold">Termos de Uso</h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-zinc-300">
          <p>O Acervo Logos é uma biblioteca teológica digital por assinatura. Ao assinar, você recebe acesso pessoal e intransferível ao acervo, à Bíblia integrada e às ferramentas de estudo, enquanto sua assinatura estiver ativa.</p>
          <p>Planos: mensal de R$ 15/mês e anual de R$ 140/ano. O pagamento é feito via Pix ou cartão, com liberação do acesso após a confirmação, por atendimento humano no WhatsApp.</p>
          <p>Você pode cancelar quando quiser, sem fidelidade, mantendo o acesso até o fim do período já pago.</p>
          <p>Os materiais do acervo são para seu estudo pessoal. Não é permitido compartilhar seu login, redistribuir, vender ou publicar os materiais fora da plataforma.</p>
          <p>Podemos atualizar estes termos e o conteúdo do acervo para melhorar o serviço. Dúvidas? Fale com a gente pelo WhatsApp ao escolher seu plano.</p>
        </div>
        <Link href="/planos" className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-amber-300">
          Ver planos
        </Link>
      </div>
    </main>
  );
}
