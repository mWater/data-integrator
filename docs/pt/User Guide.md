# Guia do usuário

Este guia é para quem usa os dados: analistas, planejadores e equipes de
monitoramento. Ele explica como encontrar dados, vê-los em um mapa, avaliar se
respondem à sua pergunta, fazer perguntas em linguagem comum, usar painéis e
levar os dados para uma planilha ou um relatório.

Você precisa de um navegador e de uma conta. Quem cria a conta é o seu
administrador. A instalação e a operação da plataforma estão descritas no
[Administrator Guide](../Administrator%20Guide.md) (em inglês). Este guia
também está disponível em [inglês](../User%20Guide.md) e em
[francês](../fr/User%20Guide.md).

- [Termos usados neste guia](#termos-usados-neste-guia)
- [Entrar](#entrar)
- [A página inicial](#a-página-inicial)
- [Encontrar dados](#encontrar-dados)
- [Consultar uma tabela](#consultar-uma-tabela)
- [Consultar uma camada de mapa](#consultar-uma-camada-de-mapa)
- [Avaliar se os dados respondem à sua pergunta](#avaliar-se-os-dados-respondem-à-sua-pergunta)
- [Fazer uma pergunta no Explorar](#fazer-uma-pergunta-no-explorar)
- [Usar um painel](#usar-um-painel)
- [Exportar dados](#exportar-dados)
- [O que sua função permite](#o-que-sua-função-permite)
- [Quando algo não funciona](#quando-algo-não-funciona)

## Termos usados neste guia

| Termo | Significado |
|---|---|
| Integração | Um pequeno programa que busca os dados de uma fonte e os mantém atualizados |
| Execução | Uma vez em que uma integração buscou dados, ou tentou buscar |
| Tabela | Dados em linhas e colunas, como uma lista de pontos de água |
| Camada raster | Um mapa feito de pequenos quadrados, cada um com um valor, como a chuva |
| Instantâneo | Uma data de uma camada raster. Uma camada mensal tem um instantâneo para cada mês |
| Área de interesse | A área para a qual os dados são carregados, em geral o seu país |
| Painel | Uma página salva de gráficos, tabelas e mapas |

Esses termos também são explicados na plataforma: na página inicial, clique em
**Como funciona**.

## Entrar

1. Abra o endereço que o seu administrador lhe deu.
2. Digite seu e-mail e sua senha e clique em **Entrar**.
3. Na primeira vez, troque a senha que você recebeu. Abra o menu sob o seu
   endereço de e-mail, no canto superior direito, clique em **Configurações** e
   vá para **Senha**. Use pelo menos 8 caracteres.

Você continua conectado por 30 dias nesse navegador. Em um computador
compartilhado, use **Sair** no mesmo menu quando terminar.

Depois de dez senhas erradas seguidas, a conta fica bloqueada por 15 minutos. Se
você esqueceu a senha, peça a um administrador que a redefina.

Para mudar o idioma, clique no globo no alto da página. Inglês, francês,
português, espanhol, malgaxe e suaíli estão disponíveis, a menos que o seu
administrador ofereça menos. Para alternar entre cores claras e escuras, vá
para **Configurações** e depois **Aparência**.

## A página inicial

![A página inicial, com três cartões, três avisos e duas listas](../images/pt/home.png)

A página inicial mostra três coisas:

- **Cartões** que levam ao Explorar, aos painéis e aos dados.
- **Avisos** sobre integrações que precisam de atenção. Leia-os antes de usar
  os dados que eles citam. *falhou* quer dizer que a última execução não
  funcionou, então os dados podem estar desatualizados. *sinalizado* quer dizer
  que os dados foram carregados, mas alguns valores parecem errados. *atrasado*
  quer dizer que nenhuma atualização funcionou há mais tempo que o esperado.
- **Seus dados**, com o horário da última atualização de cada fonte.

Os avisos são para as pessoas que gerenciam as integrações. Você não precisa
corrigi-los.

## Encontrar dados

Clique em **Dados** no alto da página.

![A página Dados, com uma caixa de busca e uma lista de fontes](../images/pt/data.png)

Digite na caixa de busca, ou clique em **Tabelas** ou **Camadas raster** para
mostrar só um tipo. Cada item diz o que são os dados, quanto há deles e quando
foram carregados pela última vez. Clique em **Abrir tabela** ou **Ver mapa**
para abri-lo.

## Consultar uma tabela

A página de uma tabela mostra as linhas mais recentes. Se a tabela tiver
localizações, clique em **Mapa** para vê-las em um mapa e em **Dados** para
voltar às linhas.

![Pontos de água de uma tabela mostrados em um mapa](../images/pt/table-map.png)

A página é uma prévia, não a tabela inteira. Ela não tem botão de download.
Para obter as linhas de que precisa, veja [Exportar dados](#exportar-dados).

## Consultar uma camada de mapa

![Uma camada de índice de seca, com seus controles à esquerda](../images/pt/layer.png)

Os controles ficam à esquerda:

- **Tempo**: mova o controle deslizante para escolher uma data. A linha abaixo
  dele diz qual instantâneo você está vendo e quantos existem.
- **Legenda**: o que as cores significam, do menor valor ao maior.
- **Opacidade**: mova o controle para a esquerda para ver mais do mapa por
  baixo.
- **Recortar para a área de interesse**: desmarque para mostrar tudo o que foi
  carregado, inclusive os valores fora da fronteira.
- **Banda**: aparece quando uma camada tem mais de um valor para cada lugar.

Clique no mapa para ler o valor naquele ponto.

Mais abaixo, à esquerda, ficam a fonte, a sua licença, as suas limitações
conhecidas e links para a sua documentação.

## Avaliar se os dados respondem à sua pergunta

Antes de usar um número em uma decisão ou em um relatório, verifique cinco
coisas. A maioria está na página da camada de mapa ou na página da integração.
Para abrir a página da integração, clique no link **de …** ao lado do nome dos
dados.

1. **Quem os produziu, e como?** Leia a descrição e a fonte. Uma estimativa
   feita por um modelo e uma pesquisa de campo respondem a perguntas
   diferentes.
2. **São recentes?** Veja a data do instantâneo ou da execução mais recente, e
   não só a data em que você abriu a página.
3. **Qual é o nível de detalhe?** As camadas climáticas globais costumam ter
   células com dezenas de quilômetros de largura. Elas mostram o padrão em um
   país, mas não dizem nada sobre uma aldeia específica.
4. **Quais são as limitações?** Quando uma fonte tem problemas conhecidos, a
   página da camada de mapa os lista abaixo da fonte. Para uma tabela, abra
   **Biblioteca**, encontre a integração e clique em **Ver detalhes**.
5. **Algo foi sinalizado?** Na página da integração, abra a aba **Execuções**.
   Uma execução marcada como *sinalizado* lista os valores que pareciam
   errados. Os dados sinalizados são carregados como chegaram: nada é removido
   nem corrigido.

Ao publicar um número, cite a fonte e a data, e respeite a licença da fonte.

## Fazer uma pergunta no Explorar

O Explorar responde a perguntas em linguagem comum. Ele escreve uma consulta ao
banco de dados, executa-a nos dados da sua implantação e mostra o resultado
como tabela, gráfico ou mapa. Ele pode ler os dados, mas não alterá-los.

O Explorar usa um modelo de inteligência artificial (IA), por isso só funciona
quando o seu administrador ativou os recursos de IA.

1. Clique em **Explorar** no alto da página.
2. Digite sua pergunta e pressione Enter. Use Shift e Enter juntos para mudar
   de linha.
3. Na primeira vez, pode aparecer um aviso sobre o que é enviado ao provedor de
   IA. Leia-o e clique em **Entendi**.
4. Aguarde a resposta. Ela pode levar um minuto ou mais.

![Uma resposta no Explorar, com uma tabela, um gráfico e uma breve explicação](../images/pt/explore-answer.png)

Para ir além, digite uma pergunta complementar abaixo da resposta. Suas
perguntas anteriores ficam listadas na página Explorar, onde você pode abri-las
ou excluí-las. Os outros usuários não as veem na lista deles, mas os
administradores podem abri-las.

### Faça boas perguntas

Diga o que quer medir, onde e em que período.

| Em vez de | Pergunte |
|---|---|
| Há uma seca? | Qual foi o índice de seca SPI-3 médio de cada região em outubro de 2026? |
| Mostre a população | Quantas pessoas vivem em cada distrito, segundo a camada de população mais recente? |
| Quais áreas estão em risco? | Liste os 10 distritos com o menor SPI-3 médio nos últimos 3 meses, com a população de cada um |

Se não souber o que está disponível, pergunte "Quais dados estão
disponíveis?".

### Confira a resposta

Os modelos de IA cometem erros, e uma resposta errada pode parecer
convincente. Antes de confiar em uma:

- Leia o título e os nomes das colunas. A tabela mede o que você perguntou?
- Confira as datas e a área que foram usadas.
- Compare um ou dois valores com a página da tabela ou com a camada de mapa.
- Clique em **SQL** para ver a consulta exata. Se você não lê SQL, peça a um
  colega que leia antes de publicar um número importante.
- Peça ao Explorar que explique: "Qual camada você usou, e para quais datas?"

Uma resposta tem no máximo 1.000 linhas, e uma consulta pode levar no máximo 15
segundos. Se uma pergunta for grande demais, pergunte sobre uma área menor ou
um período mais curto.

Não digite informações pessoais ou confidenciais em uma pergunta. A pergunta e
amostras dos resultados são enviadas ao modelo de IA. Para ver para onde vão,
abra **Configurações** e depois **Recursos de IA**.

## Usar um painel

Clique em **Painéis** e depois no nome de um painel.

![Um painel com três números, um gráfico e um mapa](../images/pt/dashboard.png)

- Use as listas no alto do painel, quando houver, para filtrá-lo.
- Clique em **Fontes** para ver quais dados o painel usa e quando foram
  atualizados pela última vez.
- Clique em **Imprimir** para imprimir o painel ou salvá-lo como PDF.

Um painel lê os dados atuais cada vez que você o abre. Seus números podem mudar
depois que chegam dados novos. Se você citar um número, anote a data.

Um painel marcado como **público** pode ser aberto por qualquer pessoa que tenha
o link, sem conta. Para os outros, é preciso ter uma conta.

### Criar um painel

Para isso, é preciso a função de editor ou de administrador, e os recursos de
IA.

1. Clique em **Painéis** e depois em **Novo painel**.
2. Descreva o que você quer: quem vai lê-lo, quais números, quais gráficos e
   quais filtros. Por exemplo: "Um painel dos pontos de água: quantos
   funcionam, por tipo e por comuna, com um mapa. Deixe as pessoas escolherem
   uma comuna."
3. O painel aparece à direita. Peça alterações até que ele fique certo.
4. Confira os números com a fonte, como em uma resposta do Explorar.
5. Clique em **Salvar painel**, digite um nome e um endereço e salve.

Depois de salvo, ele aparece na lista de painéis de todos que podem entrar.
Antes disso, fica listado em **Rascunhos**. Outras pessoas conectadas podem ver
a lista de rascunhos e abrir um rascunho, então não coloque nada privado nele.

Para alterar um painel, abra-o e clique em **Editar com o agente**. As outras
pessoas continuam vendo a versão salva até você salvar de novo.

Para voltar a uma versão anterior, clique em **Histórico** e depois em
**Restaurar** ao lado dessa versão. Isso salva uma cópia dela como a versão
mais recente, então nada se perde.

![A lista de versões salvas de um painel](../images/pt/dashboard-history.png)

**Renomear** fica no menu no fim da linha do painel na lista. Se você mudar ali
o endereço do painel, os links que as pessoas salvaram param de funcionar. Só
um administrador pode tornar um painel público.

## Exportar dados

As páginas de tabelas e de mapas não têm botão de download. Use uma das opções
abaixo.

### Uma tabela pelo Explorar

Peça os dados de que precisa e clique em **CSV** acima da tabela na resposta.
Um arquivo CSV abre no Excel e em outros programas de planilha. O arquivo tem
as linhas dessa resposta, no máximo 1.000.

### Uma consulta salva

Uma consulta salva é executada de novo cada vez que é aberta, por isso sempre
retorna dados atuais. Ela pode retornar até 10.000 linhas.

Na página Explorar, em **Consultas salvas**, clique em um nome e depois em
**Baixar CSV**.

Editores e administradores podem salvar uma nova consulta:

1. Faça uma pergunta no Explorar e confira a resposta.
2. Clique em **API** acima da tabela, digite um nome e salve.
3. Copie o link.

![A janela que mostra o link de uma consulta salva](../images/pt/save-query.png)

A mesma janela explica como usar o link:

- **Excel**: abra **Dados**, depois **Da Web**, e cole o link CSV. Atualize a
  planilha para buscar os dados atuais.
- **Google Sheets**: cole a fórmula em uma célula. Isso só funciona se a sua
  plataforma for acessível pela internet.
- **Um script**: use o comando mostrado.

**Qualquer pessoa que tenha o link pode ler o resultado sem entrar.**
Compartilhe-o como compartilharia os próprios dados. Se ele chegar à pessoa
errada, abra a consulta salva e clique em **Substituir o link**. O link antigo
para de funcionar na hora, e você precisa passar o novo link a todos que devem
tê-lo.

### Um painel

Clique em **Imprimir** e escolha salvar como PDF.

### Grandes volumes, camadas de mapa e outros sistemas

Tabelas inteiras, arquivos raster e conexões automáticas usam a interface de
programação de aplicações (API). Peça a um administrador ou a um colega técnico
que leia o [guia da API](../API.md) (em inglês).

## O que sua função permite

| | Visualizador | Editor | Administrador |
|---|---|---|---|
| Ver dados, mapas, integrações e painéis | Sim | Sim | Sim |
| Fazer perguntas no Explorar e baixar arquivos CSV | Sim | Sim | Sim |
| Abrir consultas salvas e baixar seus resultados | Sim | Sim | Sim |
| Salvar uma consulta e obter o link dela | Não | Sim | Sim |
| Criar e alterar painéis | Não | Sim | Sim |
| Adicionar, alterar e executar integrações, e enviar arquivos | Não | Sim | Sim |
| Tornar um painel público | Não | Não | Sim |
| Gerenciar usuários, credenciais e configurações | Não | Não | Sim |

## Quando algo não funciona

| O que você vê | O que fazer |
|---|---|
| Você não consegue entrar | Confira o e-mail e a senha. Depois de dez tentativas erradas, aguarde 15 minutos. Se ainda não funcionar, peça a um administrador que redefina sua senha |
| Pedem que você crie uma nova senha | Sua organização faz as senhas expirarem. Escolha uma nova |
| O Explorar diz que os recursos de IA estão desativados | Pergunte ao seu administrador se eles podem ser ativados. Você ainda pode abrir suas perguntas anteriores, e o resto da plataforma funciona sem IA |
| O Explorar diz que um limite diário foi atingido | O seu administrador define um limite diário de uso de IA. Ele é zerado à meia-noite UTC |
| O Explorar não consegue responder, ou demora demais | Pergunte sobre uma área menor ou um período mais curto, ou indique os dados a usar |
| Uma camada de mapa diz **Ainda não há dados** | A integração ainda não carregou nada. Fale com um editor |
| Os dados parecem desatualizados | Procure um aviso sobre eles na página inicial e avise um editor ou um administrador |
| Um número parece errado | Anote a página, a data e o número, e avise um editor. Não use o número até que ele seja conferido |
