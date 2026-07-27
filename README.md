# MedPeriOp — SAHISC

App simples (React Native + Expo) que orienta médicos sobre manter, suspender (e quantos
dias antes) ou ajustar a dose de medicações de uso crônico antes de cirurgia — cobrindo
cardiovascular, endócrino/hormonal/urológico, gastrointestinal/pulmonar, neurológico,
psiquiátrico, reumatológico/HIV e analgésicos.

Baseado exclusivamente na série de consensus statements da **Society for Perioperative
Assessment and Quality Improvement (SPAQI)**, publicada na *Mayo Clinic Proceedings*,
elaborada por painel multidisciplinar com metodologia Delphi modificada (ver
`src/data/referencias.ts` para as 8 referências completas).

100% local: nenhuma resposta do questionário sai do celular, não há backend, login ou
coleta de dados.

## Escopo atual

Cobre 487 fármacos em 7 classes terapêuticas. **Não cobre**: anticoagulantes/
antiagregantes (ver app AntiCoag PeriOp — SAHISC), agonistas do receptor de GLP-1 (ver
app GLP-1 PeriOp — SAHISC), gabapentinoides como analgésico/adjuvante de dor (aparecem
só como anticonvulsivante, indicação neurológica — a SPAQI reservou o uso analgésico
para outro consensus statement, ainda não incorporado), e dose de estresse de corticoide
(a própria SPAQI trata como debate em andamento, fora do escopo de suas recomendações).

Quando o artigo-fonte não define um número fixo de dias/horas de suspensão, o app
sinaliza explicitamente "decisão individualizada" em vez de estimar um valor.

## Rodando pela primeira vez

```bash
cd ~/Desktop/App-MedPeriOp-Perioperatorio
npm install
npx expo install --fix
npx expo start
```

Escaneie o QR code com o app **Expo Go** (iOS/Android) para testar.

## Estrutura do projeto

- `src/types.ts` — modelo de dados unificado para as 7 classes. Uma `RegraRecomendacao`
  pode ser `continuar`, `suspender_dia_cirurgia` (terapia crônica mantida, só a dose do
  dia é pulada), `suspender_periodo_fixo` (N dias/horas), `suspender_intervalo_dose` (N
  intervalos de dose — depende da posologia do paciente, ex.: biológicos), `reduzir_dose`
  (ex.: insulina) ou `individualizado` (sem número no artigo-fonte — nunca inventado).
  Um `Farmaco` resolve sua regra de exatamente uma forma: fixa (`regra`), por indicação
  de uso (`indicacoes` — ex.: PDE-5 inibidor varia por hipertensão pulmonar vs.
  disfunção erétil) ou por condição clínica de sim/não (`condicaoClinica` — ex.:
  metformina depende de função renal + porte da cirurgia).
- `src/data/cardiovascular.ts`, `endocrino.ts`, `giPulmonar.ts`, `neurologico.ts`,
  `psiquiatrico.ts`, `reumatologicoHiv.ts`, `analgesicos.ts` — dados clínicos por
  classe, extraídos coluna-por-coluna dos PDFs originais (não por fluxo de texto
  simples) e conferidos clinicamente antes da tradução para TypeScript. Relatórios de
  extração completos em `~/Desktop/MedPeriOp-extracao-SPAQI/*.md`. Os AINEs vêm do
  artigo reumatológico mas aparecem com `classe: "analgesicos"` — é onde o usuário vai
  procurar.
- `src/data/farmacos.ts` — combina os 7 arquivos acima. **Importante**: alguns fármacos
  (ex.: guanfacina, carbamazepina) aparecem em mais de uma classe com papéis clínicos
  diferentes — a busca (`buscarFarmaco`) é sempre por `classe + id`, nunca só por `id`.
- `src/logic/regras.ts` — motor de decisão único para as 7 classes: função pura
  `(respostas) => Recomendacao`. A complexidade deste app está no volume de fármacos
  (487), não na lógica de decisão em si (essencialmente uma consulta à regra do
  fármaco/indicação/condição selecionados).
- `src/logic/regras.test.ts` — testes da mecânica do motor com fármacos sintéticos
  (cobre os 6 tipos de regra, indicação, condição clínica, falha de janela, colisão de
  id entre classes). `src/data/farmacos.test.ts` — testes de integridade estrutural da
  base de dados combinada (sem duplicatas dentro da classe, toda regra bem-formada).
- `app/questionario/classe.tsx → farmaco.tsx → [indicacao.tsx | condicao.tsx |
  frequencia.tsx] → cirurgia.tsx → resultado.tsx` — fluxo condicional: depois de
  escolher o fármaco, o app decide a próxima tela sozinho, conforme a forma de regra
  daquele fármaco específico.

## O que o app calcula (e o que não calcula)

Calcula, a partir das respostas: se deve continuar, suspender (com data exata quando
aplicável) ou ajustar dose — incluindo o caso de a janela de suspensão já ter passado.

Não calcula: casos marcados como "individualizado" (nunca inventa um número onde a
SPAQI não define um), dose de estresse de corticoide, nem qualquer coisa fora do escopo
listado acima. O app não substitui o julgamento do médico anestesiologista responsável.

## Publicando na App Store e Google Play

Mesmo processo do app GLP-1 PeriOp (EAS Build/Submit) — ver README daquele projeto para
o passo a passo detalhado.
