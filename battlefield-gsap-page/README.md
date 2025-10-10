# Battlefield 6 — Menu de Navegação Animado com GSAP

Uma landing page temática do Battlefield 6 com um menu de navegação animado e transições cinematográficas usando GSAP e TypeScript. O projeto prioriza código limpo, arquitetura modular, acessibilidade, semântica HTML e performance de carregamento com um preloader moderno.

## Visão geral

- Menu “overlay” com animações de abertura/fechamento, zoom de fundo e texto com divisão por caracteres.
- Seção hero com título animado, CTA e vídeo de fundo controlável (play/pause).
- Preloader moderno com barras de progresso, mensagens de fase e microinterações.
- Projeto estruturado em classes coesas e reutilizáveis, seguindo SOLID e Clean Code.
- Build e desenvolvimento com Vite, tipagem estrita com TypeScript.

## Tecnologias e bibliotecas

- GSAP 3 (GreenSock): animações performáticas baseadas em timeline (to, fromTo, timeline). O projeto registra o plugin SplitText (ver observação de licenciamento abaixo).
- TypeScript 5.9: tipagem estática, modo estrito, interfaces e tipos para contratos internos do preloader e controladores de UI.
- Vite 7: ambiente de desenvolvimento rápido e build otimizado.
- HTML5 Semântico + ARIA: roles, aria-label, aria-controls, alt em imagens, headings acessíveis.
- CSS: reset externo e estilos personalizados (Google Fonts; layout responsivo do hero e overlay).

Observação sobre SplitText: trata-se de um plugin bônus da GSAP. Para uso comercial é necessário licenciamento. Caso não disponha do plugin, avalie alternativas (ex.: bibliotecas de split de texto open-source ou lógica própria de split) ou ajuste a animação para não depender desse recurso.

## Estrutura do projeto

```text
root/
  index.html
  public/
    index.html
    (imagens, vídeo, svg)
  src/
    main.ts
    style.css
    preloader/
      index.ts
      ModernPreloader.ts
      PreloaderFactory.ts
    types/
      preloader.ts
  package.json
  tsconfig.json
```

- index.html: documento principal com marcação semântica e atributos ARIA.
- public/: assets estáticos (imagens e vídeo).
- src/main.ts: “composition root” da aplicação. Inicializa preloader e controllers.
- src/preloader: preloader modular, com Factory para gerenciamento de instâncias.
- src/types/preloader.ts: contrato de tipos para o preloader (elementos, configuração, estados e timeline).

## Arquitetura e fluxos principais

O código organiza responsabilidades em controladores coesos e independentes. Cada classe encapsula um aspecto da UI/UX:

- BackgroundImageController: faz o fade/zoom das imagens de fundo do menu, controlando estado padrão e hover por item.
- MenuEventHandler: orquestra eventos de mouse sobre os itens; integra-se ao BackgroundImageController.
- MenuAnimationController: centraliza a timeline de entrada/saída do overlay, zoom de background e animação de links.
- MenuToggleController: lida com o botão de abertura/fechamento do menu.
- HeroTextAnimationController: executa a entrada do título, subtítulo e CTAs.
- VideoController: controla o vídeo do hero (play/pause) com tratamento de promessas e estados ARIA/title.
- NavigationMenuApp: ponto agregador que instancia e valida os demais controladores.
- Preloader (ModernPreloader + PreloaderFactory):
  - ModernPreloader: anima grids, linhas de conexão, blocos, contador e mensagens por fase; mantém máquina de estados (idle, loading, complete, hidden).
  - PreloaderFactory: padrão Factory para criar, iniciar e descartar instâncias com segurança.

Fluxo de execução:

1. DOMContentLoaded → initializeApp()
2. initializePreloader() → exibe preloader e, ao concluir, revela “.container”
3. Instancia a NavigationMenuApp → configura eventos, timelines e controles

## Boas práticas aplicadas

- Responsabilidade única (SRP): cada classe trata uma única preocupação (ex.: animação do menu vs. eventos do menu vs. toggle).
- Aberto/fechado (OCP): comportamentos são estendidos via configuração (passo de loading, duração, mensagens) e composição de controladores, sem alterar implementações estáveis.
- Substituição de Liskov (LSP): contratos foram pensados para permitir evolução (ex.: um futuro IPreloader) sem quebrar usos existentes.
- Segregação de Interfaces (ISP): tipos enxutos como PreloaderElements, PreloaderConfig e LoadingStep evitam “interfaces gigantes”.
- Inversão de Dependência (DIP): a criação/gerência do preloader é delegada à PreloaderFactory; controladores recebem dependências por composição, não criam “singletons” opacos.

Clean Code e legibilidade:

- Nomes intencionais (BackgroundImageController, MenuAnimationController, etc.).
- Métodos curtos, early return, side-effects controlados.
- Tratamento de erros e mensagens claras para cenários anômalos.
- Imutabilidade/readonly onde faz sentido (tipos e propriedades do preloader).
- Separação de responsabilidades entre seleção e validação de elementos, animação e eventos.

Acessibilidade e semântica HTML:

- Uso de role=“dialog”, “menubar”, “menuitem”, “banner”, “navigation”, “main”.
- Atributos aria-\* consistentes: aria-label, aria-controls, aria-expanded, aria-hidden e título para botões.
- Alt em todas as imagens do background; heading para o menu (sr-only) e para o hero.

## Migração de JavaScript para TypeScript

O código original de animação e manipulação de DOM foi convertido para TypeScript preservando a lógica e adicionando segurança de tipos:

- Tipos explícitos para NodeListOf&lt;HTMLImageElement&gt;, HTMLElement, HTMLVideoElement.
- Interfaces para contratos: AnimationConfig, PreloaderConfig, LoadingStep, AnimationTimeline.
- Modo estrito no tsconfig (strict, noFallthroughCasesInSwitch, noUncheckedSideEffectImports etc.).
- Encapsulamento com modificadores (private, readonly) e controle de estado explícito (PreloaderState).

Benefícios obtidos:

- Redução de erros em tempo de execução (ex.: null/undefined guardados por tipagem).
- Melhor experiência de refatoração (renomear símbolos/classes com segurança).
- API autodocumentada pelo editor e validação em build.

## Animações com GSAP (pontos de destaque)

- Timeline do menu: clip-path do overlay, transformação da page-content (y, rotation, scale) e ícone do botão (linhas se transformam em “X”).
- Background dinâmico: hover dos itens alterna a imagem com fade/zoom.
- Texto do menu: animação por caracteres via SplitText (quando disponível).
- Hero: entrada escalonada das palavras, subtítulo e botões com easing suave.
- Vídeo: controle de play/pause com atualização de classes e ARIA/title.

## Pré-carregador (ModernPreloader)

- Contratos tipados (PreloaderElements, PreloaderConfig, LoadingPhase, PreloaderState) em src/types/preloader.ts.
- Timelines: counter, progress, elements e exit, todas pausadas e controladas pelo ciclo de vida do preloader.
- Sequência de loading: passos configuráveis (percentual, duração, mensagem). Cada passo anima barra, contador, mensagens e microinterações (linhas/blocos).
- Sair e revelar conteúdo: escala, fade e display none do contêiner, seguidos de entrada suave do conteúdo principal .container.
- Factory: criação única, descarte seguro (destroy) e inicialização assistida (createAndStart / initializePreloader).

## Desafios reais e como foram superados

1. Seleção de elementos e estados inconsistentes de DOM

- Problema: em páginas dinâmicas é comum o seletor retornar zero elementos, quebrando animações.
- Solução: validação explícita em NavigationMenuApp.validateElements(), logs claros e early return para evitar erros em cascata.

1. Restrições de autoplay e controle de vídeo

- Problema: play() pode rejeitar a Promise em navegadores que restringem autoplay.
- Solução: vídeo marcado com muted e playsinline; chamadas play/pause protegidas com try/catch e atualização de estado/ARIA (VideoController).

1. Abertura de links bloqueada por navegadores

- Problema: window.open pode ser bloqueado por política de pop-up.
- Solução: fallback para window.location.href quando necessário, com logs de diagnóstico.

1. Integração com SplitText

- Problema: o plugin é bônus/licenciado e não vem no pacote open-source por padrão.
- Solução: registrar o plugin apenas quando disponível e, em ambientes sem o plugin, a recomendação é substituir pela animação “por palavra” ou por uma biblioteca livre de split de texto, mantendo a experiência consistente.

1. Tipos da GSAP vs. @types/gsap

- Observação: a GSAP v3 já inclui tipos embutidos; misturar @types/gsap (antigo) pode gerar inconsistências.
- Abordagem: manter skipLibCheck no tsconfig e preferir os tipos da própria GSAP. Em projetos futuros, remova dependências de tipos legadas para evitar confusão.

## Impacto para empresas e problemas resolvidos

- Consistência de marca e engajamento: animações fluidas contribuem para experiências memoráveis em campanhas, lançamentos e páginas de produto.
- Manutenibilidade e escalabilidade: arquitetura modular, contratos tipados e SOLID reduzem o custo de evolução e o risco de regressões.
- Acessibilidade e alcance: semântica e ARIA aumentam a compatibilidade com leitores de tela e dispositivos assistivos.
- Performance percebida: preloader e transições equilibradas melhoram a percepção de fluidez enquanto assets são carregados.
- Reaproveitamento: controladores independentes podem ser usados em múltiplas páginas e apps, reduzindo time-to-market.

Exemplos de dores resolvidas no dia a dia:

- “Menu animado quebra quando o DOM muda”: validações e controladores isolados mitigam o risco.
- “Vídeo não toca no mobile”: playsinline/muted e tratamento de Promise tornam o comportamento previsível.
- “Refatorar animações é arriscado”: timelines encapsuladas e tipos reduzem acoplamento e aumentam segurança na mudança.

## Como executar localmente

Pré-requisitos:

- Node.js 18+ (recomendado)

Instalação e desenvolvimento:

```bash
# instalar dependências
npm install

# subir o servidor de desenvolvimento (Vite)
npm run dev

# build de produção
npm run build

# pré-visualização do build
npm run preview
```

A aplicação principal está em index.html e referencia o módulo /src/main.ts.

## Qualidade, padrões e observações de código

- tsconfig estrito, com verificações úteis (noFallthroughCasesInSwitch, noUncheckedSideEffectImports) e moduleResolution “bundler”.
- Padrões de nomenclatura consistentes e classes com escopo claro.
- Logs de diagnóstico apenas quando necessários; erros informativos.
- Observação CSS: o arquivo src/style.css ainda pode se beneficiar de uma revisão (nomenclatura, correções de pequenas inconsistências e ajustes de responsividade). Isso não impede a execução, mas é um ponto natural de evolução.

## Próximos passos sugeridos

- Linting e formatação: adicionar ESLint + Prettier com regras para TypeScript e CSS.
- Acessibilidade: suportar prefers-reduced-motion e foco visível em elementos interativos.
- Animações sem SplitText: criar fallback nativo ou integrar biblioteca alternativa quando o plugin não estiver disponível.
- Otimização de assets: compressão de imagens/vídeos, lazy-loading e formatos modernos.
- Testes: testes unitários mínimos para controllers (ex.: VideoController, validação de elementos) com Jest + JSDOM.

## Licenciamento e créditos

- GSAP é mantido pela GreenSock; verifique os termos de uso para plugins bônus como SplitText.
- Imagens e mídia presentes em public/ são para uso demonstrativo.

## Autor e contato

Projeto desenvolvido com foco em arquitetura limpa, experiência rica e atenção aos detalhes. Em caso de dúvidas técnicas, melhorias ou oportunidades, fique à vontade para abrir uma issue ou entrar em contato.
