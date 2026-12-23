import { Link } from 'react-router';

type Secao = { id: string; titulo: string; children: React.ReactNode };

const SECOES: Secao[] = [
  {
    id: 'sessao', titulo: 'Sessão anônima e créditos',
    children: (
      <>
        <p>
          Um clique cria um participante com nome gerado e 10.000 créditos fictícios. Não há e-mail nem senha, e a sessão expira em
          cerca de 24 horas. Créditos não são dinheiro: servem só para dar lances.
        </p>
      </>
    ),
  },
  {
    id: 'reserva', titulo: 'Saldo reservado',
    children: (
      <>
        <p>
          Enquanto você lidera, o valor do lance sai do saldo livre e fica reservado. Se alguém cobrir, a reserva volta na hora. Assim um
          mesmo saldo nunca lidera leilões que só poderia pagar uma vez.
        </p>
        <p className="text-fg-muted">
          Decisão: reservar custa mais escritas por lance, todas na mesma transação. Conferir o saldo só no encerramento seria mais
          simples, mas deixaria um saldo &ldquo;vencer&rdquo; duas vezes.
        </p>
      </>
    ),
  },
  {
    id: 'automatico', titulo: 'Lance automático',
    children: (
      <>
        <p>
          Um lance pode levar um teto. Se um rival der um lance abaixo dele, o sistema cobre por você, só o necessário. O que fica
          reservado é o teto, e no fim você paga o preço final: a sobra volta ao saldo.
        </p>
        <table className="tabular-nums w-full max-w-md text-small">
          <caption className="pb-2 text-left text-fg-muted">Exemplo, com incremento mínimo de 10</caption>
          <thead className="text-left text-fg-muted">
            <tr>
              <th className="py-1 pr-4 font-normal">Quem</th>
              <th className="py-1 pr-4 font-normal">Faz</th>
              <th className="py-1 font-normal">Preço fica</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr><td className="py-1.5 pr-4">Ana</td><td className="pr-4">100, teto 200</td><td>100</td></tr>
            <tr><td className="py-1.5 pr-4">Bia</td><td className="pr-4">110</td><td>120 (Ana cobre)</td></tr>
            <tr><td className="py-1.5 pr-4">Caio</td><td className="pr-4">210</td><td>210 (passou o teto)</td></tr>
          </tbody>
        </table>
        <p className="text-fg-muted">
          Decisão: reservar o teto, e não o preço atual, impede o sistema de prometer dinheiro que o participante já gastou em outro
          lugar. O custo é o saldo parecer menor que o devido até o encerramento.
        </p>
      </>
    ),
  },
  {
    id: 'anti-sniping', titulo: 'Anti-sniping',
    children: (
      <>
        <p>
          Um lance nos últimos 30 segundos empurra o fim em mais 30, até 10 vezes. Quem espera o último instante para dar o lance não
          fecha o leilão sozinho: os outros têm tempo de responder. Depois do teto de prorrogações o lance ainda vale, mas o fim não
          anda mais, para que lances contínuos não segurem o leilão aberto para sempre.
        </p>
      </>
    ),
  },
  {
    id: 'relogio', titulo: 'Quem encerra é o servidor',
    children: (
      <>
        <p>
          O relógio da tela só mostra a contagem, ajustada pela hora do servidor. Quem decide que o leilão acabou é um serviço em
          segundo plano, a cada 2 segundos, com um único comando condicional por leilão: se um lance chegou no meio, só aquele leilão
          espera o próximo ciclo.
        </p>
      </>
    ),
  },
  {
    id: 'concorrencia', titulo: 'Dois lances no mesmo instante',
    children: (
      <>
        <p>
          Quando dois lances chegam juntos, só um grava: o leilão e os saldos têm controle de versão, e o perdedor recebe um conflito e
          tenta de novo. Repetir o mesmo lance por falha de rede devolve a resposta do primeiro, sem reservar duas vezes.
        </p>
      </>
    ),
  },
  {
    id: 'tempo-real', titulo: 'Tempo real',
    children: (
      <>
        <p>
          Cada mudança é gravada junto com um evento na mesma transação, e um despachante entrega o evento ao navegador por SignalR.
          Nada se perde se o processo cair entre gravar e avisar. O preço é um atraso de até cerca de 250 ms.
        </p>
      </>
    ),
  },
  {
    id: 'bots', titulo: 'Os bots',
    children: (
      <>
        <p>
          Os participantes chamados &ldquo;Bot ...&rdquo; criam leilões e dão lances para a casa nunca estar vazia. Eles passam pelas
          mesmas regras que você: não dão lance no próprio leilão, dependem de saldo e respeitam o mínimo.
        </p>
      </>
    ),
  },
];

export default function ComoFuncionaPage() {
  return (
    <article className="flex flex-col gap-10">
      <header className="flex max-w-prose flex-col gap-2">
        <h1 className="text-h2 font-semibold">Como funciona</h1>
        <p className="text-fg-muted">
          O Kane é uma demonstração de leilão em tempo real. Esta página explica as regras e o motivo de cada decisão.{' '}
          <Link to="/" className="text-primary underline">Ver os leilões</Link>
        </p>
      </header>
      <div className="flex flex-col divide-y divide-border">
        {SECOES.map((s) => (
          <section key={s.id} aria-labelledby={s.id} className="grid gap-3 py-6 first:pt-0 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
            <h2 id={s.id} className="text-lead font-semibold">{s.titulo}</h2>
            <div className="flex max-w-prose flex-col gap-3">{s.children}</div>
          </section>
        ))}
      </div>
    </article>
  );
}
