import Link from "next/link";

export default function PrivacidadePage() {
  return (
    <main className="min-h-screen bg-[#05060a] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold">Política de Privacidade</h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-zinc-300">
          <p>Coletamos apenas os dados necessários para criar sua conta, liberar sua assinatura e manter seus estudos salvos, como nome, e-mail, favoritos, anotações e histórico de leitura.</p>
          <p>Não vendemos seus dados pessoais. Usamos serviços de infraestrutura e pagamento para operar a plataforma, sempre limitados ao necessário para o serviço funcionar.</p>
          <p>Você pode pedir a correção ou a exclusão dos seus dados falando com a gente pelo WhatsApp usado na assinatura.</p>
          <p>Podemos atualizar esta política para refletir melhorias do serviço. A versão vigente é sempre a publicada nesta página.</p>
        </div>
        <Link href="/" className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-amber-300">
          Voltar para a página inicial
        </Link>
      </div>
    </main>
  );
}
