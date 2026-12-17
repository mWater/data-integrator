# Treinamento

Três sessões para ensinar uma equipe nacional a usar e a operar o Data
Integrator. Uma pessoa pode conduzi-las, presencialmente ou on-line, ou cada
pessoa pode fazê-las sozinha. Elas também estão disponíveis em
[inglês](../Training.md) e em [francês](../fr/Training.md).

| Sessão | Para quem | Duração | Função necessária |
|---|---|---|---|
| [1. Usar os dados](#sessão-1-usar-os-dados) | Analistas, planejadores, equipes de monitoramento | 2 horas | Visualizador. Editor para o último exercício |
| [2. Operar uma implantação](#sessão-2-operar-uma-implantação) | A equipe de operação | 3 horas | Administrador |
| [3. Adicionar e manter integrações](#sessão-3-adicionar-e-manter-integrações) | Os gestores de dados e a equipe de operação | 3 horas | Editor. Administrador para as credenciais |

Cada sessão tem um objetivo, um roteiro com horários e exercícios. Cada
exercício termina com uma verificação, para que todos saibam se deu certo.

Os links para os guias do administrador e de operação levam a documentos em
inglês.

## Preparação

**Use uma implantação de treinamento, não a que é usada no dia a dia.** Os
participantes vão errar de propósito, e um exercício exclui dados. Um segundo
servidor pequeno funciona bem, ou uma
[instalação de desenvolvimento](../Quickstart.md) em um computador.

Um ou dois dias antes, um administrador da implantação de treinamento faz o
seguinte:

1. Definir a área de interesse padrão para o seu país.
2. Na Biblioteca, instalar `copernicus_spi3` e
   `geoboundaries_admin_boundaries`, e esperar que as duas tenham sido
   concluídas com sucesso. Para um país grande, conte algumas horas.
3. Ativar os recursos de IA e conferir que o Explorar responde a uma pergunta.
   Sem eles, deixe de fora os exercícios marcados com *precisa de IA*.
4. Importar a integração de treinamento e carregar o primeiro arquivo dela,
   como no [exercício 3.1](#exercício-31-importar-uma-integração-e-carregar-um-arquivo),
   para que a sessão 1 tenha pontos de água para ver. Excluí-la antes da
   sessão 3.
5. Criar uma conta para cada pessoa. Entregar as senhas pessoalmente.
6. Abrir uma conta na rede que o grupo vai usar.

A sessão 3 usa quatro arquivos. Baixe-os da
[pasta de treinamento](../training/):

| Arquivo | O que é |
|---|---|
| [training_water_points.integration.json](../training/training_water_points.integration.json) | Uma pequena integração que carrega pontos de água a partir de um arquivo CSV |
| [water-points-1-good.csv](../training/water-points-1-good.csv) | 30 pontos de água, todos corretos |
| [water-points-2-errors.csv](../training/water-points-2-errors.csv) | Os mesmos pontos com dois erros |
| [water-points-3-wrong-columns.csv](../training/water-points-3-wrong-columns.csv) | Os mesmos pontos com uma coluna renomeada |

Os pontos de água são inventados. Os lugares ficam em Madagascar, mas os
exercícios funcionam em qualquer país. Os arquivos estão em inglês, assim como
os nomes de colunas citados nos exercícios.

## Sessão 1. Usar os dados

**Objetivo.** Cada pessoa sabe encontrar dados, avaliar se respondem a uma
pergunta, obter uma resposta do Explorar e conferi-la, e levar o resultado para
uma planilha.

| Minutos | Tema | Guia |
|---|---|---|
| 10 | O que a plataforma faz, e os termos que ela usa | [Termos](User%20Guide.md#termos-usados-neste-guia) |
| 10 | Entrar, trocar a senha, escolher um idioma | [Entrar](User%20Guide.md#entrar) |
| 25 | Encontrar dados e ler um mapa. Exercício 1.1 | [Encontrar dados](User%20Guide.md#encontrar-dados) |
| 20 | Avaliar uma fonte. Exercício 1.2 | [Avaliar os dados](User%20Guide.md#avaliar-se-os-dados-respondem-à-sua-pergunta) |
| 10 | Intervalo | |
| 25 | Perguntar e conferir. Exercício 1.3 | [Explorar](User%20Guide.md#fazer-uma-pergunta-no-explorar) |
| 15 | Painéis e exportação. Exercícios 1.4 e 1.5 | [Exportar dados](User%20Guide.md#exportar-dados) |
| 5 | Perguntas, e a quem pedir ajuda | |

### Exercício 1.1. Encontrar dados e ler um mapa

1. Abra **Dados** e encontre o índice de seca SPI-3.
2. Abra o mapa dele e encontre a capital do seu país.
3. Clique na capital e anote o valor.
4. Mova o controle de tempo para o mesmo mês um ano antes. Clique de novo.

**Verificação:** você tem dois valores e duas datas. Valores negativos são mais
secos que o normal para a estação, e valores positivos, mais úmidos. Compare com
o colega ao lado: pequenas diferenças querem dizer que vocês clicaram em
células diferentes.

### Exercício 1.2. Avaliar uma fonte

Na mesma página, encontre as respostas:

1. Quem produz esses dados?
2. Qual é a data do instantâneo mais recente?
3. Qual é o tamanho de uma célula? Aproxime até ver os quadrados.
4. Você pode publicar um mapa feito com esses dados? O que precisa escrever ao
   lado dele?
5. Você poderia usá-los para decidir qual de duas aldeias vizinhas precisa de
   um poço? Por quê?

**Verificação:** o produtor é o Centro Comum de Investigação da Comissão
Europeia, por meio do Observatório Global da Seca do Copernicus. A licença
permite publicar o mapa se você citar a fonte. As células têm cerca de 28 km de
largura, então a resposta à última pergunta é não: duas aldeias vizinhas
costumam ficar na mesma célula.

### Exercício 1.3. Perguntar e conferir

*Precisa de IA.*

1. No Explorar, pergunte: "Qual foi o índice de seca SPI-3 médio no meu país em
   cada mês do último ano? Mostre um gráfico."
2. Anote o mês mais seco e o valor dele.
3. Clique em **SQL**. Que camada ele leu? Não é preciso entender o resto.
4. Abra o mapa da camada de seca nesse mês. A maior parte do país parece seca?
5. Faça uma pergunta complementar: "Qual região foi a mais seca nesse mês?"

**Verificação:** o mapa confere com o gráfico. Se não conferir, pergunte ao
Explorar quais datas e qual área ele usou.

**Para discutir:** o que poderia dar errado se você copiasse a primeira
resposta em um relatório sem fazer o passo 4?

### Exercício 1.4. Ler um painel e exportar dados

1. Abra um painel, se houver um. Clique em **Fontes**. De quando são os dados?
2. Na resposta do exercício 1.3, clique em **CSV** e abra o arquivo no seu
   programa de planilhas.

**Verificação:** a planilha tem 12 linhas, ou perto disso, e os valores
conferem com o gráfico.

### Exercício 1.5. Criar um painel

*Precisa de IA e da função de editor. Quem conduz pode mostrar na tela.*

1. Clique em **Painéis** e depois em **Novo painel**.
2. Escreva: "Um painel dos pontos de água do treinamento: quantos funcionam,
   por tipo e por comuna, com um mapa. Deixe as pessoas escolherem uma comuna."
3. Confira o total com a tabela **Training water points**.
4. Salve-o. Peça uma alteração com **Editar com o agente** e salve de novo.
5. Abra **Histórico** e restaure a primeira versão.

**Verificação:** o painel mostra 30 pontos de água, dos quais 22 funcionam. O
histórico lista três versões, e a mais recente diz que foi restaurada a partir
da primeira.

## Sessão 2. Operar uma implantação

**Objetivo.** Cada pessoa sabe gerenciar usuários, ler o estado de uma
implantação, descobrir por que uma execução falhou e restaurar um backup.

| Minutos | Tema | Guia |
|---|---|---|
| 15 | As partes de uma implantação, e o que um backup precisa conter | [How it works](../Administrator%20Guide.md#how-the-platform-works) |
| 15 | As configurações e o arquivo de configurações | [Configuration Manual](../Configuration%20Manual.md) |
| 25 | Usuários e funções. Exercício 2.1 | [Manage users](../Administrator%20Guide.md#manage-users) |
| 35 | Monitoramento e falhas. Exercícios 2.2 e 2.3 | [Monitor](../Administrator%20Guide.md#monitor-the-deployment) |
| 10 | Intervalo | |
| 55 | Backup e restauração. Exercício 2.4 | [Restore](../Operating%20Procedures.md#restore) |
| 15 | Atualização, no servidor de treinamento. Exercício 2.5 | [Upgrade](../Operating%20Procedures.md#upgrade) |
| 10 | Quem faz o quê a cada dia, e quem é chamado quando algo falha | [Procedures](../Operating%20Procedures.md) |

### Exercício 2.1. Alguém chega, esquece a senha e vai embora

1. Adicione um usuário `trainee@example.org` com a função de visualizador.
   Copie a senha.
2. Em uma janela anônima do navegador, entre como esse usuário. Há uma
   engrenagem no alto da página? Você encontra **Executar agora** em uma
   integração?
3. Como administrador, mude a função para editor. Recarregue a outra janela. O
   que mudou?
4. Clique em **Redefinir senha**. O que acontece na outra janela?
5. Entre com a nova senha e depois clique em **Desativar** na primeira janela.
6. Clique em **Remover**. Leia a mensagem antes de confirmar.

**Verificação:** o visualizador não tem engrenagem nem **Executar agora**. O
editor tem **Executar agora**. Redefinir a senha e desativar a conta encerram a
sessão: no clique seguinte, a pessoa precisa entrar de novo.

### Exercício 2.2. Verificar a implantação

1. Faça [a verificação diária](../Operating%20Procedures.md#check-the-deployment-each-day),
   com a lista à sua frente.
2. Anote o uso de disco, a memória livre e quantas execuções foram concluídas
   com sucesso nas últimas 24 horas.

**Verificação:** você sabe se a implantação precisa de atenção, e por quê.

### Exercício 2.3. Descobrir por que uma execução falhou

1. Na Biblioteca, instale **Vazão dos rios** e deixe **Executar ingestão
   agora** marcado. Não defina a credencial.
2. Aguarde um minuto e abra a página inicial.
3. Encontre a mensagem que explica a falha.
4. O que você faria para corrigir? Onde conseguiria o valor?
5. Abra o menu da integração e clique em **Pausar**. Olhe de novo a página
   inicial.

**Verificação:** a página inicial mostra dois avisos, *falhou* e *credenciais*.
A mensagem diz "Secret cds_api_token is not set for this integration". Depois de
pausar, os dois avisos desaparecem, embora nada tenha sido corrigido.

**Para discutir:** por que é arriscado pausar uma integração e esquecê-la?

### Exercício 2.4. Backup e restauração

Isso exige um servidor Ubuntu 24.04 livre para o grupo. A instalação demora,
então comece o passo 2 antes do intervalo.

1. Crie o script de backup a partir de
   [Back up](../Operating%20Procedures.md#back-up) e execute-o. Quais são as
   quatro partes dele?
2. No servidor livre, siga
   [Restore on a new server](../Operating%20Procedures.md#on-a-new-server).
3. Faça as verificações do fim desse procedimento.

Sem um servidor livre, use o servidor de treinamento. Faça um backup, exclua
uma integração pequena e siga
[Restore on the same server](../Operating%20Procedures.md#on-the-same-server).

**Verificação:** a integração e os dados dela estão lá, e você consegue entrar
com a mesma senha de antes.

**Para discutir:** o que você perderia se o backup não tivesse o arquivo de
configurações? Onde a sua organização deve guardar a cópia dela?

### Exercício 2.5. Atualizar

1. Abra as notas da versão mais recente. Ela altera o banco de dados? Exige
   `IMAGES=1`?
2. Siga [Upgrade](../Operating%20Procedures.md#upgrade) no servidor de
   treinamento. Se ele já tiver a versão mais recente, instale a mesma de novo.

**Verificação:** a verificação de saúde mostra o novo build e não informa
nenhum problema.

## Sessão 3. Adicionar e manter integrações

**Objetivo.** Cada pessoa sabe adicionar uma integração de cada uma das três
formas, carregar um arquivo, reconhecer dados sinalizados e com falha, e voltar
a uma versão anterior.

| Minutos | Tema | Guia |
|---|---|---|
| 15 | Do que uma integração é feita: definição, código, saídas, verificações | [How it works](../Administrator%20Guide.md#how-the-platform-works) |
| 40 | Arquivos. Exercícios 3.1 e 3.2 | [Uploaded files](../Administrator%20Guide.md#work-with-uploaded-files) |
| 25 | A Biblioteca. Exercício 3.3 | [Add an integration](../Administrator%20Guide.md#add-an-integration) |
| 10 | Intervalo | |
| 60 | Criar uma nova. Exercício 3.4 | [Design](../Administrator%20Guide.md#design-a-new-one) |
| 15 | Alterar e excluir. Exercício 3.5 | [Manage](../Administrator%20Guide.md#manage-an-integration) |
| 15 | Escolher as três primeiras fontes a conectar depois do treinamento | |

### Exercício 3.1. Importar uma integração e carregar um arquivo

Se várias pessoas compartilham uma implantação, façam os exercícios 3.1, 3.2 e
3.5 juntas ou uma depois da outra: a integração só pode ser instalada uma vez.

1. Clique em **Integrações**, depois em **Importar**, e escolha
   `training_water_points.integration.json`.
2. Abra a aba **Código**. Você encontra os nomes das colunas que ela espera?
3. Clique em **Executar agora**. O que aparece?
4. Em **Arquivos**, clique em **Enviar…** e escolha `water-points-1-good.csv`.
5. Quando a execução terminar, abra a aba **Dados**, depois a página da tabela,
   e clique em **Mapa**.

**Verificação:** no passo 3, aparece que a integração está esperando um
arquivo. Depois do passo 4, a execução foi concluída com sucesso e carregou 30
linhas.

### Exercício 3.2. Dados sinalizados, dados com falha e voltar atrás

1. Clique em **Substituir…** e escolha `water-points-2-errors.csv`.
2. Abra a aba **Execuções**. Qual é o status? Quais são os dois valores
   errados? As linhas foram carregadas?
3. Clique em **Substituir…** e escolha `water-points-3-wrong-columns.csv`. Qual
   é o status agora? Quantas linhas a tabela tem?
4. Abra **Histórico**. Qual versão é a atual?
5. Clique em **Executar com esta versão** ao lado da versão 1.

**Verificação:**

| Arquivo | Status | Mensagem | Tabela depois |
|---|---|---|---|
| 2, com erros | sinalizado | `users: 1 value outside 0 to 5000` e `type: 1 value not in the column's codes` | 30 linhas, com os valores errados nelas |
| 3, colunas erradas | falhou | `The file is missing these columns: users` | Ainda as 30 linhas do arquivo 2 |
| De volta ao 1 | concluído com sucesso | | 30 linhas corretas, e a versão 1 é a atual |

**Para discutir:** quem na sua organização deve corrigir um valor sinalizado: a
pessoa que enviou o arquivo, ou a pessoa que vê o aviso?

### Exercício 3.3. Instalar da Biblioteca

1. Encontre na Biblioteca um item que ajude no seu trabalho e clique em **Ver
   detalhes**. Leia a fonte, a licença e as limitações dele.
2. Ele precisa de uma credencial? Qual é o agendamento?
3. Instale-o. Escolha um pequeno, como a previsão SPI-3, se quiser vê-lo
   terminar hoje.
4. Abra a aba **Definição** e mude o agendamento para que ele comece 30 minutos
   mais tarde. Abra **Histórico de versões**.

**Verificação:** o histórico mostra duas versões, com a sua conta ao lado da
mais recente.

### Exercício 3.4. Criar uma integração

*Precisa de IA.* Use uma fonte pública de que o seu país precise, ou esta: a
chuva mensal de três cidades, do serviço de meteorologia histórica Open-Meteo,
que não exige conta.

1. Antes de começar, anote: o endereço da documentação da fonte, o que cada
   linha deve conter, as unidades, com que frequência os dados mudam e quais
   valores seriam impossíveis.
2. Clique em **Integrações** e depois em **Nova integração**. Descreva a fonte
   com as suas anotações.
3. Responda às perguntas do agente e aguarde enquanto ele testa.
4. Compare três valores com o próprio site da fonte.
5. Use a [lista de verificação](../Administrator%20Guide.md#design-a-new-one)
   (em inglês) antes de terminar.

**Verificação:** a integração foi executada, três valores conferem, e alguém
que não estava na sessão consegue entender os dados só pela descrição.

### Exercício 3.5. Alterar e excluir

1. Abra o menu da integração de treinamento e clique em **Exportar**. Abra o
   arquivo em um editor de texto. Ele contém os dados?
2. Clique em **Pausar** e depois em **Retomar**. O que muda na página?
3. Clique em **Excluir**. Leia a mensagem. O que será excluído?
4. Digite o identificador e confirme.
5. Importe o arquivo que você exportou. O que está faltando?

**Verificação:** a exportação contém a definição e o código, mas nenhuma linha
e nenhum arquivo enviado. Depois de importá-la, a integração volta, mas vazia e
pausada.

## Depois do treinamento

Combinem estes pontos antes que os participantes saiam:

- quem faz a verificação diária, e quem a faz quando essa pessoa não está
- quem pode aprovar uma nova integração, um painel público e um novo
  administrador
- onde ficam os backups, e a data do próximo ensaio de restauração
- as três primeiras fontes a conectar, e quem vai cuidar de cada uma

Um mês depois, reúnam-se por meia hora. Olhem juntos a página inicial e
analisem uma execução que falhou.
