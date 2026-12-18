# Portfólio de Mateus Costa · Direção de design

## Direção ASCII

O portfólio abre com o nome de Mateus Costa, uma apresentação em primeira pessoa e um retrato feito a partir da foto enviada. A foto foi convertida em uma grade de 94 × 75 caracteres. A densidade dos caracteres descreve os tons do rosto e do cabelo. Uma onda de luz percorre o retrato, e o visitante pode pausar o movimento ou voltar à foto original.

**V4 (atual).** O fundo passou a usar o motor de animais ASCII do ascii-chrome-theme (Mukund Kapoor) e do ascii-animals (drewdi), ambos MIT, em `assets/zoo/` com as licenças. Cada seção tem a sua espécie, com troca em fade: carpas no topo, águas-vivas na Lunmi, borboletas no Melhorar Prompt, beija-flores no HandPaint, garças no ChapiX, andorinhas no SprintG, mariposas no Sobre e tartarugas no Contato. Os textos não têm mais fundo: os animais passam por trás e ficam desbotados nessa área (o "véu", ajustado em `setVeil`), e as letras ganham um halo leve. Tema claro e escuro (botão no canto, lembrado no navegador, padrão pelo sistema). Grade de 10 × 14 px alinhada à página em todas as cenas. Retrato: a versão TXT feita pelo autor, sem o fundo branco, em mosaico; passar o mouse revela a foto. A versão PNG fica em `?retrato=png` para comparar. Código: `assets/site.js`.

**V3 (substituída).** Lago de azulejos no estilo "Tiles" do Devault: fundo branco com grade de 16 px, carpas feitas de células coloridas com glifos (`% t S X ;`) nadando, fugindo do cursor e mergulhando por baixo dos textos; marcas coloridas piscando; ondas no rastro do mouse. Tudo na página se alinha a essa grade. Nome em mosaico no topo; cada projeto tem uma cena viva: Lunmi com a orb real (`assets/orb`, MIT) e uma conversa de exemplo, Melhorar Prompt reescrevendo o texto célula a célula, HandPaint com uma mão ASCII que desenha e apaga (segue o mouse), ChapiX como ilha com habitantes, SprintG como quadro com Ctrl+K. Sobre usa o retrato em mosaico fino. Botão para pausar o movimento e respeito a `prefers-reduced-motion`. Código: `assets/tiles.js`.

**V2 (substituída).** Arte datilografada: tinta sobre papel, sem neon.

- **Tipografia.** Archivo (eixo de largura) em todo o texto; Courier Prime só no retrato e nos exemplos reais de entrada/saída. Nada de mono como fantasia "tech".
- **Cores.** Papel cinza neutro `#EBECEA`, tinta `#1A1A17`, tinta secundária `#57554E`, vermelho `#C8321A` só no hover de links.
- **Composição.** Primeira tela = retrato + frase em primeira pessoa + índice dos projetos. Depois, cada projeto como verbete: coluna de metadados fixa à esquerda, texto à direita, filetes de 1px. Colofão no fim.
- **Interação.** O retrato é datilografado linha a linha ao carregar e uma passada lenta de tinta percorre o rosto. Hover do índice inverte a linha (tinta/papel). Sem fade no scroll, sem cards, sem pílulas.
- **Evitado de propósito:** fundo escuro com acento neon, gradientes, glass, nome gigante em caixa alta, cards e grades de "facts", rótulos acima de títulos, setas animadas, frases-fórmula.

## Referências visuais

- **Devault.** A biblioteca mostra como a densidade dos caracteres muda a leitura de uma foto. O retrato usa as variações de luminosidade da própria imagem. [ASCII Art Library](https://devault.design/ascii-art-generator/library/)
- **ASCII Magic.** Os exemplos de arte tipográfica em movimento serviram de referência para concentrar o efeito no retrato. [Animated ASCII Art Library](https://www.ascii-magic.com/ascii)
- **Koi Pond e Kail Designs.** Os links foram fornecidos como referências de movimento. As demonstrações específicas ficaram indisponíveis para inspeção nesta etapa. [MotionSites](https://motionsites.ai/?prompt=koi-pond) · [Kail Designs](https://x.com/kail_designs/status/2034170010361598134/video/1)

## Referências de conteúdo

| Referência | Aplicação no portfólio |
| --- | --- |
| [Brittany Chiang](https://brittanychiang.com/) | Destacar poucos projetos com descrição e mídia, com acesso ao arquivo de projetos. |
| [Paco Coursey](https://paco.me/) | Escrever uma frase clara sobre o que cada ferramenta faz. |
| [Rauno Freiberg](https://rauno.me/projects) | Dar aos experimentos um índice curto, com links diretos para cada trabalho. |
| [Marco Ayuste](https://marcoayuste.com/projects/personal-site) | Estruturar os casos em problema, papel, decisões e resultado. |
| [Josh W. Comeau](https://www.joshwcomeau.com/effective-portfolio/) | Escolher trabalhos que mostrem como você constrói software e facilitar a leitura por quem está avaliando o portfólio. |

## Projetos para a primeira versão

| Projeto | Papel na página | O que vale mostrar |
| --- | --- | --- |
| [Lunmi](https://github.com/MateusCosta888/Lunmi) | Estudo de caso principal. Tem documentação, captura pública e um instalador indicado no README. | Uma sequência curta com **pedido → ação → resultado observado**. A captura real já está na proposta. O caso pode explicar confirmações, interrupção e o que a interface informa quando o resultado fica incerto. |
| [Melhorar Prompt](https://github.com/Chapisco888/Prompt-Improve-Mod) | Caso curto de ferramenta para desenvolvedores. | Um antes e depois baseado nos exemplos do README. Mostrar como a revisão aparece e onde a pessoa decide se envia o texto. |
| [HandPaint](https://github.com/MateusCosta888/HandPinter) | Caso visual de visão computacional. O nome do produto vem do README, e o repositório se chama HandPinter. | Um clipe com o gesto de desenhar, o traço na tela e a troca para a borracha. A experiência precisa de uma gravação real. |

## Outros projetos avaliados

- [ChapiX](https://github.com/MateusCosta888/Chapix---Divine-SandBox) tem um recorte próprio para um futuro caso de jogos. O README descreve um sandbox em C++ e Raylib com terreno procedural e habitantes autônomos. Um clipe de construção e evolução de um assentamento daria contexto visual.
- [SprintG](https://github.com/MateusCosta888/SprintGestor) merece espaço se você quiser dar mais peso a interfaces web. O README documenta um gestor de sprints com janelas arrastáveis e paleta de comandos. A URL de produção informada no repositório ficou sem validação nesta etapa.
- O README de [koharu na conta Chapisco888](https://github.com/Chapisco888/koharu) aponta para o [projeto original koharu-rs](https://github.com/koharu-rs/koharu). Uma eventual entrada no portfólio depende de identificar a contribuição específica e dar o crédito correspondente.
- O **Assistente** local é um candidato a experimento de interface por voz, com um orbe como elemento principal. **Lunmi Fast** cabe dentro da história técnica da Lunmi quando houver resultados medidos que você queira publicar. **ClusterTruck Coop** tem uma história de sincronização de física em rede que cabe em um recorte de jogos. Esses três foram avaliados pela documentação local.

## Estrutura proposta

**Página inicial** → apresentação em primeira pessoa → retrato ASCII → Lunmi → Melhorar Prompt e HandPaint → perfis no GitHub.

**Página de projeto** → captura ou clipe → problema → sua contribuição → duas ou três decisões de engenharia → resultado e limitações → código ou release público.

O primeiro caso deve mostrar a ação mais simples que você consiga demonstrar de ponta a ponta. Por exemplo, pedir que a Lunmi crie uma pasta de teste, mostrar a confirmação quando aplicável e terminar com o resultado em tela.

## Versão 1 (18/11/2026)

- `index.html` + `assets/portrait.js` (grade 94 × 75 gerada da foto) + `assets/lunmi-dark.png` (captura do README da Lunmi).
- Ordem: retrato ASCII com onda de luz, pausar e ver foto → Lunmi (pedido → ação → resultado) → outros projetos (Melhorar Prompt com antes/depois real, HandPaint, ChapiX, SprintG) → sobre → contato.
- O que um portfólio precisa e foi aplicado: poucos projetos reais em destaque, o que cada um faz em uma frase, como você pensa (verificação, confirmação, limites), links diretos para código, leitura rápida para recrutador e profundidade para quem lê o código.
- Pendências: e-mail/LinkedIn, gravações reais (Lunmi, HandPaint, ChapiX), domínio e hospedagem.

## Escopo desta etapa

A pesquisa cruzou os READMEs dos seis repositórios públicos, a documentação local e as referências de design. O protótipo vive em `index.html` e usa recursos locais para o retrato e a captura da Lunmi. [MateusCosta888](https://github.com/MateusCosta888?tab=repositories) · [Chapisco888](https://github.com/Chapisco888?tab=repositories)

Ainda faltam as demonstrações reais, o canal de contato e a descrição da sua contribuição individual em cada caso. Os projetos foram avaliados pela documentação e pela mídia disponível. As funcionalidades descritas não foram reexecutadas nesta etapa.
