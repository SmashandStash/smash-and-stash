/* Palavra do dia: o Chip lê um versículo por dia e, na segunda aba, conversa sobre ele. Troca à meia-noite do aparelho.
   A voz é a do próprio aparelho. A página não guarda nem envia nada.
   Texto bíblico: Bíblia Livre, de Diego Santos, Mario Sérgio e Marco Teles, licença CC BY 3.0 BR. Alguns versículos aparecem só em parte.
   A fala do Chip é do jogo, não é texto da Bíblia. */
(() => {
  const V = [
    ["Salmos 18:2", "O SENHOR é minha rocha, e minha fortaleza, e meu libertador, meu Deus, meu rochedo, em quem confio; é meu escudo, e a força da minha salvação, meu alto refúgio.", "Sabe aquela rocha que não quebra nem com picareta? É assim que Deus protege a gente."],
    ["Isaías 40:29", "Ele dá força ao cansado, e multiplica as forças daquele que não tem vigor.", "Cansou? Tudo bem. Peça força a Deus, que ele ajuda a continuar."],
    ["Salmos 23:1", "O SENHOR é meu pastor, nada me faltará.", "Um bom pastor conhece cada ovelha e cuida dela. Deus cuida de você assim também."],
    ["Provérbios 3:5", "Confia no SENHOR com todo o teu coração; e não te apoies em teu próprio entendimento.", "A gente nem sempre entende tudo. Quando não der para entender, dá para confiar em Deus."],
    ["Salmos 145:18", "O SENHOR está perto de todos os que o chamam; de todos os que clamam a ele sinceramente.", "Não precisa de palavra difícil para orar. Fale com sinceridade, que Deus está perto."],
    ["Efésios 6:10", "Fortalecei-vos no Senhor e na força do seu poder.", "A maior força não vem do braço. Vem de estar perto do Senhor."],
    ["Mateus 18:20", "Pois onde dois ou três estiverem reunidos em meu nome, ali eu estou no meio deles.", "Chame um amigo ou alguém da família para orar com você. Jesus prometeu estar junto."],
    ["Salmos 34:1", "Louvarei ao SENHOR em todo tempo; haverá louvor a ele continuamente em minha boca.", "Agradeça nos dias bons e nos difíceis também. O coração fica mais leve."],
    ["Salmos 121:7", "O SENHOR te guardará de todo mal; ele guardará a tua alma.", "Antes de sair de casa, lembre: Deus está cuidando de você."],
    ["2 Coríntios 9:7", "Cada qual faça como propõe em seu coração, não com tristeza, ou por obrigação; porque Deus ama ao que dá com alegria.", "Dividir fica mais gostoso quando vem do coração. Que tal ajudar alguém hoje?"],
    ["Tiago 1:5", "Se algum de vós tem falta de sabedoria, peça a Deus, que concede generosamente a todos sem repreender, e lhe será dada.", "Não sabe o que fazer? Peça sabedoria a Deus. Ele não briga com quem pergunta."],
    ["João 3:16", "Porque Deus amou ao mundo de tal maneira, que deu o seu Filho unigênito; para que todo aquele que nele crê não pereça, mas tenha a vida eterna.", "O maior presente de todos já foi dado: Deus deu o próprio Filho por amor a você."],
    ["João 11:25", "Eu sou a ressurreição, e a vida; quem crê em mim, ainda que esteja morto, viverá.", "Com Jesus, nem a morte tem a última palavra. Essa é a nossa esperança."],
    ["Mateus 6:34", "Não andeis, pois, ansiosos pelo dia de amanhã, porque o amanhã cuidará de si mesmo. Basta a cada dia o seu mal.", "Um dia de cada vez! Faça o melhor de hoje e deixe o amanhã com Deus."],
    ["João 14:27", "A paz vos deixo, minha paz vos dou; vou dá-la a vós, não como o mundo a dá. Não se perturbe vosso coração, nem se atemorize.", "A paz de Jesus não depende de tudo dar certo. Ela fica com a gente até no aperto."],
    ["Salmos 100:5", "Porque o SENHOR é bom, sua bondade dura para sempre; e a fidelidade dele continua de geração após geração.", "O tempo passa, tudo muda, mas a bondade de Deus continua a mesma."],
    ["1 Coríntios 15:57", "Mas graças a Deus, que nos dá vitória por meio do nosso Senhor Jesus Cristo.", "A vitória mais importante Jesus já ganhou por nós. Só falta agradecer!"],
    ["Salmos 138:3", "No dia em que clamei, tu me respondeste; e me fortaleceste com força em minha alma.", "Deus ouve quando a gente chama. E a coragem chega bem na hora certa."],
    ["Números 6:24", "O SENHOR te abençoe, e te guarde.", "Essa bênção é para você hoje. Leve ela para alguém também!"],
    ["2 Coríntios 5:17", "Portanto, se alguém está em Cristo, uma nova criatura é; as coisas velhas já passaram, eis que tudo se fez novo.", "Errou ontem? Com Jesus dá para recomeçar de verdade."],
    ["Salmos 27:14", "Espera no SENHOR, esforça-te, e ele fortalecerá o teu coração; espera pois ao SENHOR.", "Esperar é difícil, eu sei. Mas quem espera em Deus vai ficando mais forte."],
    ["Romanos 8:28", "E sabemos que todas as coisas juntamente contribuem para o bem daqueles que amam a Deus, dos que são chamados segundo o seu propósito.", "Até o que hoje parece ruim, Deus consegue usar para o nosso bem."],
    ["Salmos 133:1", "Vede como é bom e agradável que irmãos convivam em união!", "Time unido é bonito de ver. Que tal fazer as pazes com alguém hoje?"],
    ["Êxodo 14:14", "O SENHOR lutará por vós, e vós ficai quietos.", "Tem luta que a gente não vence no grito. Fique calmo e deixe Deus agir."],
    ["Jeremias 33:3", "Clama a mim, e eu te responderei; e te direi coisas grandes e difíceis que tu não conheces.", "Ore hoje. Deus gosta de mostrar coisas que a gente nem imaginava."],
    ["Efésios 4:32", "Sede benignos uns com os outros, misericordiosos, perdoando-vos uns aos outros, como também Deus vos perdoou em Cristo.", "Deus perdoou a gente. Então dá para perdoar o amigo que errou também."],
    ["Mateus 6:33", "Mas buscai primeiramente o Reino de Deus e a sua justiça, e todas estas coisas vos serão acrescentadas.", "Coloque Deus em primeiro lugar. O resto vai achando o seu lugar."],
    ["Mateus 5:16", "Assim brilhe vossa luz diante das pessoas, para que vejam vossas boas obras, e glorifiquem ao vosso Pai, que está nos céus.", "Uma boa ação hoje pode fazer alguém enxergar Deus em você."],
    ["Josué 1:9", "Olha que te mando que te esforces e sejas valente: não temas nem desmaies, porque o SENHOR teu Deus será contigo onde quer que fores.", "Está com medo de alguma coisa? Vá com coragem, porque Deus vai junto."],
    ["1 Tessalonicenses 5:18", "Agradecei em tudo, pois essa é a vontade de Deus em Cristo Jesus para vós mesmos.", "Pense em três coisas boas de hoje e agradeça a Deus por elas."],
    ["Naum 1:7", "O SENHOR é bom, é fortaleza no dia da angústia; ele conhece os que nele confiam.", "Quando o dia aperta, Deus é o lugar seguro para correr."],
    ["Isaías 41:13", "Porque eu, o SENHOR teu Deus, te seguro pela tua mão direita, e te digo: Não temas; eu te ajudo.", "Imagine Deus segurando a sua mão agora. É isso que ele promete."],
    ["Salmos 16:8", "Ponho ao SENHOR continuamente diante de mim; porque ele está à minha direita; nunca serei abalado.", "Quem anda com Deus do lado não cai com qualquer vento."],
    ["Sofonias 3:17", "O SENHOR está no meio de ti, guerreiro que salva; ele terá prazer em ti com alegria.", "Deus se alegra com você! Leia de novo e deixe isso entrar no coração."],
    ["Isaías 43:2", "Quando passares pelas águas, estarei contigo; e ao passares pelos rios, eles não te submergirão.", "Pode vir rio fundo. Ele não disse que não teria água, disse que estaria junto."],
    ["Romanos 8:37", "Mas em todas estas coisas somos mais que vencedores, por meio daquele que nos amou.", "Em Jesus você já está no time vencedor. Não desista!"],
    ["Tiago 1:17", "Toda boa dádiva e todo dom perfeito vem do alto, e desce do Pai das luzes, em quem não há mudança nem sombra de variação.", "Tudo de bom que você tem veio de Deus. E ele não muda de ideia sobre você."],
    ["1 Coríntios 10:31", "Portanto, ao comer, ou ao beber, ou ao fazer qualquer coisa, fazei tudo para a glória de Deus.", "Estudar, trabalhar e até jogar: faça tudo de um jeito que agrade a Deus."],
    ["Hebreus 11:1", "Ora, a fé é a certeza das coisas que se esperam, e a prova das coisas que não se veem.", "Fé é confiar antes de ver. Igual plantar a semente e esperar a árvore."],
    ["1 Coríntios 16:14", "Todas as vossas coisas sejam feitas em amor.", "Antes de falar ou fazer, pergunte: tem amor nisso aqui?"],
    ["João 1:5", "A luz brilha nas trevas; e as trevas não a compreenderam.", "Uma luz pequena já vence um quarto escuro. Imagine a luz de Jesus!"],
    ["Eclesiastes 3:1", "Para todas as coisas há um tempo determinado, e todo propósito abaixo do céu tem seu tempo.", "Tem hora de plantar e hora de colher. Não se apresse, seu tempo vai chegar."],
    ["Salmos 119:105", "Tua palavra é lâmpada para meus pés e luz para meu caminho.", "Está meio perdido? A Palavra de Deus é como a lanterna que mostra o próximo passo."],
    ["Provérbios 15:1", "A resposta suave desvia o furor, mas a palavra pesada faz a ira aumentar.", "Responder com calma acaba com muita briga. Experimente hoje!"],
    ["2 Tessalonicenses 3:3", "Fiel é o Senhor, que vos fortalecerá e vos guardará do maligno.", "A gente falha, mas Deus é fiel. Ele fortalece e protege."],
    ["Salmos 143:8", "De madrugada faze com que eu ouça tua bondade, porque em ti confio; faze-me saber o caminho que devo seguir, porque a ti levanto minha alma.", "Comece o dia perguntando a Deus qual é o caminho. Ele mostra."],
    ["Provérbios 4:23", "Acima de tudo o que se deve guardar, guarda o teu coração; porque dele procedem as saídas da vida.", "Cuide do que entra no seu coração. É dele que sai tudo o que você faz."],
    ["Salmos 121:2", "Meu socorro vem do SENHOR, que fez os céus e a terra.", "Quem fez o céu e a terra é quem ajuda você. Pode pedir!"],
    ["Colossenses 3:15", "A paz de Deus, para a qual também fostes chamados em um só corpo, governe em vossos corações, e sede gratos.", "Está em dúvida? Escolha o caminho que traz a paz de Deus."],
    ["Hebreus 4:16", "Portanto, acheguemo-nos com confiança ao trono da graça, para que possamos receber misericórdia e encontrar graça para sermos socorridos no tempo adequado.", "Pode chegar perto de Deus sem medo. Ele recebe você com carinho."],
    ["Miqueias 6:8", "Ele já declarou a ti, ó ser humano, o que é bom; e que mais o SENHOR pede de ti, a não ser fazer o que é justo, amar a bondade, e andar humildemente com teu Deus?", "Ser justo, ser bom e ser humilde. Três coisas simples para praticar hoje."],
    ["Romanos 12:12", "Alegrai-vos na esperança. Sede pacientes na aflição. Perseverai na oração.", "Alegria, paciência e oração. Uma boa mochila para o dia de hoje!"],
    ["Salmos 118:14", "O SENHOR é minha força e minha canção, porque ele tem sido minha salvação.", "Cante um louvor hoje, mesmo desafinado como eu. Deus gosta!"],
    ["Mateus 19:26", "Para os seres humanos, isto é impossível; mas para Deus tudo é possível.", "Para a gente tem coisa que não dá. Para Deus, sempre dá."],
    ["Salmos 40:1", "Esperei com esperança no SENHOR, e ele se inclinou a mim, e ouviu o meu clamor.", "Deus se inclina para ouvir você, como quem chega bem pertinho."],
    ["Mateus 5:9", "Benditos são os pacíficos, porque eles serão chamados filhos de Deus.", "Ser forte é bom. Fazer as pazes é melhor ainda."],
    ["1 João 4:19", "Nós o amamos, porque ele nos amou primeiro.", "A gente ama porque Deus amou primeiro. Ele deu o primeiro passo."],
    ["Romanos 8:31", "Então, que diremos acerca dessas coisas? Se Deus é por nós, quem será contra nós?", "O adversário parece grande? Com Deus do seu lado, não precisa ter medo."],
    ["Salmos 62:1", "Certamente minha alma se aquieta por causa de Deus; dele vem minha salvação.", "Pare um minutinho em silêncio. Deus também fala na calma."],
    ["Salmos 27:1", "O SENHOR é minha luz e minha salvação; a quem temerei? O SENHOR é a força da minha vida; de quem terei medo?", "O escuro perde a graça quando a luz chega. Deus é a sua luz."],
    ["João 8:32", "E conhecereis a verdade, e a verdade vos libertará.", "A verdade às vezes dá trabalho, mas ela deixa a gente livre."],
    ["Isaías 55:6", "Buscai ao SENHOR enquanto se pode achar; invocai-o enquanto ele está perto.", "Não deixe para depois. Hoje é um ótimo dia para buscar a Deus."],
    ["1 Crônicas 16:11", "Procurai ao SENHOR e à sua força; buscai a sua face continuamente.", "Buscar a Deus não é só no domingo. É um pouquinho todo dia."],
    ["Mateus 7:12", "Portanto tudo o que quiserdes que os outros vos façam, fazei-lhes vós também assim; porque esta é a Lei e os Profetas.", "Trate os outros como você gosta de ser tratado. Vale até com o time adversário!"],
    ["Salmos 30:5", "O choro fica pela noite, mas a alegria vem pela manhã.", "Se a noite foi difícil, aguente firme. A manhã está chegando."],
    ["João 16:33", "Estas coisas tenho vos dito para que tenhais paz em mim; no mundo tereis aflição; mas tende bom ânimo; eu venci o mundo.", "Jesus avisou que teria luta. Mas também avisou que ele já venceu."],
    ["Salmos 23:4", "Ainda que eu venha a andar pelo vale da sombra da morte, não temerei mal algum, porque tu estás comigo; tua vara e teu cajado me consolam.", "Até no vale mais escuro você não anda sozinho."],
    ["Apocalipse 21:4", "E Deus limpará toda lágrima dos olhos deles; e não haverá mais morte, nem pranto, nem clamor, nem mais haverá dor; porque as primeiras coisas já passaram.", "Vai chegar o dia sem choro e sem dor. Deus mesmo vai enxugar cada lágrima."],
    ["Salmos 86:5", "Pois tu, Senhor, és bom, perdoador, e grande em bondade para todos os que clamam a ti.", "Pediu perdão de coração? Deus é bom e perdoa."],
    ["Lucas 1:37", "Para Deus nada será impossível.", "Tem um sonho que parece impossível? Conte para Deus hoje."],
    ["João 13:34", "Um novo mandamento vos dou: que vos ameis uns aos outros; tal como eu vos amei, também ameis vós uns aos outros.", "Jesus amou servindo. Ame alguém hoje com uma ajuda de verdade."],
    ["Salmos 150:6", "Tudo quanto tem fôlego, louve ao SENHOR! Aleluia!", "Está respirando? Então já tem motivo para louvar. Aleluia!"],
    ["Salmos 34:8", "Experimentai, e vede que o SENHOR é bom; bem-aventurado é o homem que confia nele.", "Não basta ouvir falar. Experimente confiar em Deus e veja como ele é bom."],
    ["João 10:10", "Eu vim para que tenham vida, e a tenham em abundância.", "Jesus não quer que você só vá levando. Ele quer dar vida de verdade."],
    ["Provérbios 17:22", "O coração alegre é um bom remédio, mas o espírito abatido faz os ossos se secarem.", "Um sorriso faz bem para você e para quem está perto. Espalhe alegria!"],
    ["Gálatas 6:9", "Porém não cansemos de fazer o bem, pois no tempo devido colheremos, se não desistirmos.", "Continue fazendo o bem, mesmo sem ninguém ver. A colheita chega."],
    ["Colossenses 3:23", "E tudo quanto fizerdes, fazei de coração, como para o Senhor, e não para as pessoas.", "Capriche no que fizer hoje, como se fosse direto para Deus."],
    ["Salmos 37:4", "E agrada-te no SENHOR; e ele te dará os pedidos de teu coração.", "Alegre-se em Deus primeiro. Ele conhece os desejos do seu coração."],
    ["João 15:5", "Eu sou a videira, vós sois os ramos; quem está em mim, e eu nele, esse dá muito fruto; porque sem mim nada podeis fazer.", "Galho longe da árvore seca. Fique pertinho de Jesus."],
    ["João 15:13", "Ninguém tem maior amor que este: que alguém ponha sua vida por seus amigos.", "Jesus chamou a gente de amigo e deu a vida por nós. Que amizade!"],
    ["Lucas 18:27", "As coisas que são impossíveis para os seres humanos são possíveis para Deus.", "Fez tudo o que podia? Então entregue o resto a Deus."],
    ["Jeremias 17:7", "Bendito o homem que confia no SENHOR, cuja confiança é o SENHOR.", "Quem confia em Deus tem raiz funda e não cai fácil."],
    ["Salmos 5:3", "SENHOR, pela manhã ouvirás minha voz; pela manhã apresentarei meu clamor a ti, e ficarei esperando.", "Que tal falar com Deus logo cedo, antes de pegar o celular?"],
    ["Lucas 6:31", "E como vós quereis que as pessoas vos façam, fazei-lhes vós também da mesma maneira.", "Quer respeito? Comece dando respeito. Quer carinho? Comece dando carinho."],
    ["Atos 16:31", "Crê no Senhor Jesus Cristo, e serás salvo, tu e a tua casa.", "Crer em Jesus muda a gente. E pode alcançar a casa inteira."],
    ["Gálatas 5:22", "Mas o fruto do Espírito é: amor, alegria, paz, paciência, benignidade, bondade, fidelidade.", "Qual desses frutos você quer ver crescer em você hoje?"],
    ["Isaías 54:10", "Porque montes se removerão e morros se retirarão, porém minha bondade não se removerá de ti, nem o pacto de minha paz se retirará, diz o SENHOR, que tem compaixão de ti.", "Até montanha sai do lugar, mas o amor de Deus por você não sai."],
    ["Marcos 9:23", "Tudo é possível ao que crê.", "Se a fé estiver pequena, peça ajuda. Jesus fortalece quem quer crer."],
    ["1 Samuel 16:7", "O homem olha o que está diante de seus olhos, mas o SENHOR olha o coração.", "A skin pode ser bonita, mas Deus olha é o coração."],
    ["Salmos 28:7", "O SENHOR é a minha força e meu escudo; meu coração confiou nele, e foi socorrido.", "Deus é o escudo que nunca quebra. Confie nele."],
    ["1 Coríntios 13:13", "E agora continuam a fé, a esperança, e o amor, estes três; porém o maior destes é o amor.", "De tudo o que a gente faz, o que fica mesmo é o amor."],
    ["Provérbios 19:21", "Há muitos pensamentos no coração do homem; porém o conselho do SENHOR prevalecerá.", "Faça seus planos, sim. Mas deixe Deus mudar a rota quando precisar."],
    ["Salmos 100:4", "Entrai pelas portas dele com agradecimento, por seus pátios com canto de louvor; agradecei a ele, e bendizei o seu nome.", "Entre na presença de Deus com um \"obrigado\". É um ótimo começo."],
    ["Lucas 6:36", "Portanto, sede misericordiosos, como também o vosso Pai é misericordioso.", "Alguém errou com você? Tenha paciência, como Deus tem com a gente."],
    ["Salmos 103:1", "Louva ao SENHOR, ó minha alma; e que todo o meu interior louve ao seu santo nome.", "Louve com tudo o que tem aí dentro, não só com a boca."],
    ["Provérbios 11:25", "A alma generosa prosperará, e aquele que saciar também será saciado.", "Quem ajuda também acaba sendo ajudado. Divida alguma coisa hoje."],
    ["Isaías 26:3", "Tu guardarás em completa paz aquele que tem firme entendimento, pois ele confia em ti.", "Quando a cabeça estiver agitada, pense em Deus. A paz vem chegando."],
    ["Romanos 12:21", "Não sejas vencido pelo mal, mas vence o mal com o bem.", "Não devolva na mesma moeda. Responda com o bem e quebre a corrente."],
    ["Hebreus 13:5", "Não te deixarei, nem te desampararei.", "Pode faltar muita coisa, mas Deus não vai faltar."],
    ["Lamentações 3:22", "É pelas bondades do SENHOR que não somos consumidos, porque suas misericórdias não têm fim.", "Hoje tem misericórdia nova para você. Comece de novo!"],
    ["1 João 3:18", "Meus filhinhos, amemos não de palavra, nem de língua, mas sim com ação e verdade.", "Falar \"eu te amo\" é bom. Mostrar com atitude é melhor ainda."],
    ["Filipenses 4:6", "Não estejais ansiosos por coisa alguma; mas em tudo, por meio de orações e súplicas com ações de gratidão, sejam os vossos pedidos conhecidos por Deus.", "Troque a preocupação por oração. E não esqueça de agradecer."],
    ["1 Pedro 5:7", "Lançando sobre ele toda a vossa ansiedade; porque ele tem cuidado de vós.", "Tire esse peso das costas e entregue a Deus. Ele cuida de você."],
    ["Salmos 9:1", "Louvarei a ti, SENHOR com todo o meu coração; contarei todas as tuas maravilhas.", "Conte para alguém uma coisa boa que Deus já fez na sua vida."],
    ["Romanos 10:13", "Todo aquele que invocar o nome do Senhor será salvo.", "\"Todo aquele\" inclui você. É só chamar por Jesus."],
    ["Isaías 40:31", "Mas os que confiam no SENHOR renovarão as forças, subirão com asas como águias; correrão, e não se cansarão; caminharão, e não se fatigarão.", "Quem confia em Deus ganha novas forças, como águia que volta a voar."],
    ["João 14:6", "Eu sou o caminho, e a verdade, e a vida. Ninguém vem ao Pai, a não ser por mim.", "Muitos caminhos confundem. Jesus disse: o caminho sou eu."],
    ["Isaías 12:2", "Eis que Deus é minha salvação; nele confiarei, e não terei medo; porque minha força e minha canção é o SENHOR DEUS; e ele tem sido minha salvação.", "Quando o medo bater, diga: eu confio em Deus e não vou temer."],
    ["Salmos 46:1", "Deus é nosso refúgio e força; socorro oportuno nas angústias.", "No aperto, a ajuda de Deus não está longe. Ela está bem aqui."],
    ["João 14:1", "Não se perturbe vosso coração; credes em Deus, crede também em mim.", "Respire fundo. Jesus sabe o que você está passando e pede: confie em mim."],
    ["Romanos 5:8", "Mas Deus prova o seu amor por nós através de Cristo haver morrido por nós, quando ainda éramos pecadores.", "Deus não esperou a gente ficar perfeito para nos amar."],
    ["Mateus 5:14", "Vós sois a luz do mundo.", "Você foi feito para iluminar. Não esconda o que Deus colocou em você."],
    ["1 Tessalonicenses 5:11", "Exortai-vos uns aos outros, e edificai-vos uns aos outros, como já fazeis.", "Mande uma mensagem boa para alguém hoje. Pode mudar o dia da pessoa."],
    ["Filipenses 4:13", "Posso todas as coisas em Cristo que me fortalece.", "Com pouco ou com muito, Cristo dá força para seguir firme."],
    ["Filipenses 4:7", "A paz de Deus, que excede todo entendimento, guardará os vossos corações e as vossas mentes em Cristo Jesus.", "Tem uma paz que a gente nem consegue explicar. Ela vem de Deus."],
    ["Apocalipse 3:20", "Eu estou à porta, e bato; se alguém ouvir a minha voz, e abrir a porta, entrarei até ele, e cearei com ele, e ele comigo.", "Jesus bate na porta com educação. Abra o coração para ele hoje."],
    ["2 Coríntios 5:7", "Andamos pela fé, e não pela vista.", "Você não precisa ver a estrada inteira. Dê o próximo passo com fé."],
    ["Provérbios 16:24", "Favo de mel são as palavras suaves: doces para a alma, e remédio para os ossos.", "Palavra boa é doce como mel. Elogie alguém hoje!"],
    ["João 15:12", "Este é meu mandamento: que vos ameis uns aos outros, assim como eu vos amei.", "Jesus é o nosso exemplo. Ame do jeito que ele amou."],
    ["Gálatas 6:2", "Levai as cargas uns dos outros, e assim cumprireis a lei de Cristo.", "Ninguém carrega tudo sozinho. Ajude alguém com o peso dele hoje."],
    ["Provérbios 17:17", "O amigo ama em todo tempo, e o irmão nasce para ajudar na angústia.", "Amigo de verdade aparece na hora difícil. Seja esse amigo."],
    ["Salmos 19:1", "Os céus declaram a glória de Deus; e o firmamento anuncia a obra de suas mãos.", "Olhe para o céu hoje. Tudo aquilo foi Deus quem fez!"],
    ["Marcos 12:31", "Amarás ao teu próximo como a ti mesmo.", "Cuide do outro com o mesmo carinho que você tem com você. É simples e muda tudo!"],
    ["Hebreus 13:8", "Jesus Cristo é o mesmo ontem, hoje, e eternamente.", "Os anos passam, e Jesus continua o mesmo. Dá para confiar."],
    ["Isaías 41:10", "Não temas, porque eu estou contigo; não te assombres, porque eu sou teu Deus. Eu te fortaleço, te ajudo, e te sustento com a minha mão direita de justiça.", "Deus não diz só \"não tenha medo\". Ele diz: eu estou com você."],
    ["Neemias 8:10", "A alegria do SENHOR é vossa força.", "A alegria que vem de Deus dá força até para o dia mais pesado."],
    ["Provérbios 22:6", "Instrui ao menino em seu caminho, e até quando envelhecer, não se desviará dele.", "O que a gente aprende de bom quando pequeno leva para a vida toda."],
    ["Provérbios 10:12", "O ódio desperta brigas; mas o amor cobre todas as transgressões.", "Dá para continuar a briga ou dá para amar. Escolha o amor."],
    ["Filipenses 4:4", "Alegrai-vos sempre no Senhor. Volto a dizer: alegrai-vos.", "Paulo falou duas vezes para ninguém esquecer: alegre-se!"],
    ["Salmos 91:1", "Aquele que mora no esconderijo do Altíssimo, à sombra do Todo-Poderoso habitará.", "Quem fica perto de Deus descansa na sombra dele, como debaixo de uma boa árvore."],
    ["1 João 1:9", "Se confessarmos nossos pecados, ele é fiel e justo para nos perdoar os pecados e nos purificar de toda injustiça.", "Errou? Conte para Deus. Ele perdoa e limpa o coração."],
    ["Mateus 11:28", "Vinde a mim todos vós que estais cansados e sobrecarregados, e eu vos farei descansar.", "Está cansado? Esse convite é para você. Vá até Jesus e descanse."],
    ["Salmos 51:10", "Cria em mim um coração puro, ó Deus; e renova um espírito firme em meu interior.", "Peça hoje um coração limpo. Essa oração Deus gosta de ouvir."],
    ["Salmos 119:11", "Guardei a tua palavra em meu coração, para eu não pecar contra ti.", "Escolha um versículo e guarde de cor. Um dia ele vai ajudar você."],
    ["Salmos 31:24", "Sede fortes, e ele fortalecerá vosso coração, todos vós que esperais no SENHOR.", "Força, coração! Quem espera em Deus não espera à toa."],
    ["Lamentações 3:25", "Bom é o SENHOR para os que nele esperam, para a alma que o busca.", "Quem procura a Deus descobre como ele é bom."],
    ["Salmos 126:3", "Grandes coisas o SENHOR fez para nós; por isso estamos alegres.", "Olhe para trás e veja quanta coisa Deus já fez. Dá até vontade de sorrir!"],
    ["Salmos 145:9", "O SENHOR é bom para com todos; e suas misericórdias estão sobre todas as obras que ele fez.", "A bondade de Deus é para todo mundo. Seja bom com todos também."],
    ["2 Timóteo 1:7", "Pois Deus não nos deu espírito de medo; mas sim de força, de amor, e de moderação.", "O medo não veio de Deus. Dele vêm força, amor e equilíbrio."],
    ["Jeremias 29:11", "Porque eu sei os pensamentos que penso quanto a vós, diz o SENHOR, pensamentos de paz, e não de mal, para vos dar um futuro com esperança.", "Deus pensa coisas boas sobre você. Tem futuro e tem esperança."],
    ["Salmos 139:14", "Eu te louvarei porque de um jeito assombroso e maravilhoso eu fui feito; maravilhosas são tuas obras; e minha alma sabe muito bem.", "Você foi feito com capricho pelas mãos de Deus. Não se compare com ninguém."],
    ["Salmos 55:22", "Entrega tuas preocupações ao SENHOR, e ele te sustentará; ele não permitirá que o justo fique caído para sempre.", "Entregue a preocupação a Deus. Ele segura você."],
    ["Provérbios 16:3", "Confia tuas obras ao SENHOR, e teus pensamentos serão firmados.", "Antes de começar qualquer coisa hoje, coloque nas mãos de Deus."],
    ["1 João 4:18", "No amor não há medo; pelo contrário, o perfeito amor expulsa o medo.", "O amor de Deus manda o medo embora. Descanse nesse amor."],
    ["1 João 5:4", "Pois todo aquele que é nascido de Deus vence o mundo; e esta é a vitória que vence o mundo: a nossa fé.", "Fé também vence batalha. A sua pode ser pequena, mas Deus é grande."],
    ["Tiago 4:8", "Aproximai-vos de Deus, e ele se aproximará de vós.", "Dê um passo na direção de Deus. Ele vem ao seu encontro."],
    ["Provérbios 16:9", "O coração do homem planeja seu caminho, mas é o SENHOR que dirige seus passos.", "A gente faz o mapa, e Deus guia os passos."],
    ["Salmos 126:5", "Os que semeiam em lágrimas colherão com alegria.", "Lágrima também é semente. Um dia ela vira alegria."],
    ["Filipenses 1:6", "Aquele que começou a boa obra em vós irá completá-la até o dia de Jesus Cristo.", "Você ainda está em construção, e Deus não larga obra pela metade."],
    ["Salmos 90:12", "Ensina-nos a contar nossos dias de tal maneira que alcancemos um coração sábio.", "Cada dia é um presente. Use o de hoje com sabedoria."],
    ["João 8:12", "Eu sou a luz do mundo; quem me seguir não andará em trevas, mas terá luz de vida.", "Siga Jesus e você não vai tropeçar no escuro."],
    ["Efésios 2:8", "Pela graça sois salvos, por meio da fé; e isto não vem de vós; é dom de Deus.", "Salvação não se compra nem com todo o ouro do jogo. É presente de Deus."],
    ["Salmos 103:8", "Misericordioso e piedoso é o SENHOR, que demora para se irar, e é grande em bondade.", "Deus tem muita paciência com a gente. Vamos ter com os outros também?"],
    ["Provérbios 18:10", "O nome do SENHOR é uma torre forte; o justo correrá até ele, e ficará seguro.", "O nome do Senhor é uma torre que nunca cai. Corra para lá!"],
    ["Salmos 91:2", "Direi ao SENHOR: Tu és meu refúgio e minha fortaleza; Deus meu, em quem confio.", "Diga hoje em voz alta: Deus é o meu refúgio, eu confio nele."],
    ["João 6:35", "Eu sou o pão da vida; quem vem a mim de maneira nenhuma terá fome, e quem crê em mim nunca terá sede.", "Tem uma fome que comida não mata. Jesus enche esse vazio."],
    ["João 10:11", "Eu sou o bom Pastor; o bom Pastor dá sua vida pelas ovelhas.", "O bom pastor não foge do lobo. Jesus deu a vida para proteger a gente."],
    ["Salmos 103:2", "Louva ao SENHOR, ó minha alma; e não te esqueças de nenhum dos benefícios dele.", "Faça uma lista do que Deus já fez por você. Vai faltar papel!"],
    ["Salmos 37:5", "Entrega o teu caminho ao SENHOR; confia nele, e ele agirá.", "Entregue o caminho a Deus e confie. Ele vai agir."],
    ["Provérbios 12:25", "A ansiedade no coração do homem o abate; mas uma boa palavra o alegra.", "Tem alguém preocupado perto de você? Uma palavra boa pode alegrar essa pessoa."],
    ["Romanos 15:13", "O Deus da esperança vos encha de toda alegria e paz na fé, para que abundeis em esperança no poder do Espírito Santo.", "Que hoje o seu coração fique cheio de alegria, paz e esperança."],
    ["Salmos 62:8", "Confiai, povo, nele em todo o tempo; derramai vosso coração diante dele; Deus é nosso refúgio.", "Conte tudo para Deus, até o que dói. Ele aguenta ouvir."],
    ["Colossenses 3:13", "Suportai-vos uns aos outros, e perdoai-vos uns aos outros, se alguém tiver queixa contra outro. Como Cristo vos perdoou, assim também fazei.", "Perdoar é difícil, mas deixa a mochila bem mais leve."],
    ["Mateus 7:7", "Pedi, e vos será dado; buscai, e achareis; batei, e vos será aberto.", "Peça, procure, bata. Não desista na primeira tentativa!"],
    ["Salmos 107:1", "Agradecei ao SENHOR, porque ele é bom; porque sua bondade dura para sempre.", "Diga \"obrigado, Senhor\" agora mesmo. Leva um segundo e faz bem."],
    ["2 Coríntios 12:9", "Minha graça te basta, porque meu poder se aperfeiçoa na fraqueza.", "Sentiu que é fraco? É aí que a força de Deus aparece."],
    ["Salmos 91:11", "Porque ele ordenou aos anjos quanto a ti, para que guardem todos os teus caminhos.", "Você não anda sozinho por aí. Deus mandou guardar os seus caminhos."],
    ["Salmos 56:3", "No dia em que eu tiver medo, eu confiarei em ti.", "Até quem tem fé sente medo. A diferença é em quem a gente confia."],
    ["1 João 4:7", "Amados, nos amemos uns aos outros; porque o amor é de Deus, e todo aquele que ama é nascido de Deus e conhece a Deus.", "Quando a gente ama de verdade, mostra que conhece a Deus."],
    ["Salmos 147:3", "Ele sara aos de coração partido, e os cura de suas dores.", "Se o coração está machucado, Deus sabe cuidar dele. Conte com ele, e com quem ama você também."],
    ["Deuteronômio 31:6", "Esforçai-vos e tende ânimo; não temais, nem tenhais medo deles: que o SENHOR teu Deus é o que vai contigo: não te deixará nem te desamparará.", "Ânimo! Deus vai com você e não abandona no meio do caminho."]
  ];
  const NATAL = ["Lucas 2:11", "Hoje na cidade de Davi vos nasceu o Salvador, que é Cristo, o Senhor.", "O maior presente do Natal chegou numa manjedoura. Feliz Natal, e feliz aniversário, Jesus!"];
  const $ = k => document.getElementById("palavra" + (k ? "-" + k : "")), cx = $(); if (!cx) return;
  const CALMO = matchMedia("(prefers-reduced-motion:reduce)").matches, fala = window.speechSynthesis;
  let dia = -1, hoje, aba = 0, vez = 0, relogio = 0, lendo = false, visivel = false, jaLeu = false;

  /* ===== versículo do dia ===== */
  const texto = () => hoje[aba + 1];
  function escreve() {
    const q = $("texto"); q.textContent = "";
    texto().split(" ").forEach((p, i) => { if (i) q.append(" "); const s = document.createElement("span"); s.textContent = p; q.append(s); });
    q.classList.toggle("dochip", aba === 1); $("ref").textContent = aba ? "Chip, sobre " + hoje[0] : hoje[0];
  }
  function confere() {
    const h = new Date(), n = Math.floor(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) / 864e5);
    if (n === dia) return; dia = n; para();
    hoje = h.getMonth() === 11 && h.getDate() === 25 ? NATAL : V[n % V.length]; jaLeu = false; escreve(); if (visivel) comeca();
  }

  /* ===== o Chip: duas folhas de 30 quadros ===== */
  const chip = $("chip"); let quadro = 0, bicho = 0;
  function anda() {
    clearInterval(bicho); bicho = 0; if (!visivel || CALMO || document.hidden) return;
    bicho = setInterval(() => { quadro = (quadro + 1) % 30; chip.style.backgroundPosition = quadro % 6 * 20 + "% " + Math.floor(quadro / 6) * 25 + "%"; }, lendo ? 62 : 110);
  }
  const veste = () => { chip.classList.toggle("falando", aba === 1); anda(); };

  /* ===== leitura: acende palavra por palavra ===== */
  const palavras = () => [...$("texto").children];
  const acende = n => palavras().forEach((s, i) => { s.className = i < n ? "lida" : i === n ? "agora" : ""; });
  function para(fim) {
    vez++; clearTimeout(relogio); if (fala && lendo) fala.cancel(); lendo = false;
    palavras().forEach(s => { s.className = ""; }); cx.classList.remove("lendo"); $("ouvir-t").textContent = "Ouvir o Chip"; $("ouvir").setAttribute("aria-pressed", "false"); anda();
  }
  function corre(v, de, ritmo, fim) { /* sem aviso da voz, segue pelo tamanho das palavras */
    const L = palavras(); let i = de;
    const vai = () => { if (v !== vez) return; if (i >= L.length) { fim(); return; } acende(i); const p = L[i++].textContent; relogio = setTimeout(vai, (p.length * 52 + (/[.!?]$/.test(p) ? 330 : /[,;:]$/.test(p) ? 180 : 70)) * ritmo); };
    vai();
  }
  function comeca() { if (jaLeu || CALMO) return; jaLeu = true; para(); const v = vez; lendo = true; cx.classList.add("lendo"); anda(); corre(v, 0, 1, () => para()); }

  /* ===== voz ===== */
  const ORD = { "1 Samuel": "Primeiro Samuel", "1 Crônicas": "Primeiro Crônicas", "1 Coríntios": "Primeira aos Coríntios", "2 Coríntios": "Segunda aos Coríntios", "1 Tessalonicenses": "Primeira aos Tessalonicenses", "2 Tessalonicenses": "Segunda aos Tessalonicenses", "2 Timóteo": "Segunda a Timóteo", "1 Pedro": "Primeira de Pedro", "1 João": "Primeira de João", "Salmos": "Salmo" };
  const dita = r => { const m = r.match(/^(.*) (\d+):(\d+)$/), l = ORD[m[1]] || m[1]; return l + (l === "Salmo" ? " " : ", capítulo ") + m[2] + ", versículo " + m[3] + "."; };
  const voz = () => { const L = (fala ? fala.getVoices() : []).filter(v => /^pt/i.test(v.lang)), nota = v => (/br/i.test(v.lang) ? 4 : 0) + (v.localService ? 2 : 0) + (/natural|enhanced|premium/i.test(v.name) ? 1 : 0); return L.sort((a, b) => nota(b) - nota(a))[0]; };
  const diz = t => { $("aviso").textContent = t; };
  function ouve() {
    if (lendo && cx.classList.contains("voz")) { para(); cx.classList.remove("voz"); return; }
    para(); diz(""); jaLeu = true;
    const vz = voz(); if (!vz && fala.getVoices().length) { diz("Este aparelho não tem voz em português. Você pode ler junto com o Chip!"); jaLeu = false; comeca(); return; }
    const v = vez, tx = texto(), u = new SpeechSynthesisUtterance(tx.replace(/SENHOR/g, "Senhor").replace(/DEUS/g, "Deus") + (aba ? "" : " " + dita(hoje[0])));
    u.lang = vz ? vz.lang : "pt-BR"; if (vz) u.voice = vz; u.rate = .95; u.pitch = 1;
    let avisou = false; const L = palavras(), ini = []; let c = 0; L.forEach(s => { ini.push(c); c += s.textContent.length + 1; });
    const fim = () => { if (v === vez) { para(); cx.classList.remove("voz"); } };
    u.onstart = () => { if (v !== vez) return; relogio = setTimeout(() => { if (!avisou && v === vez) corre(v, 1, 1.05, () => acende(L.length)); }, 700); acende(0); };
    u.onboundary = e => { if (v !== vez || (e.name && e.name !== "word")) return; if (!avisou) { avisou = true; clearTimeout(relogio); } let i = 0; while (i + 1 < ini.length && ini[i + 1] <= e.charIndex) i++; acende(e.charIndex >= c - 1 ? L.length : i); };
    u.onend = fim; u.onerror = e => { if (v === vez) { if (e.error !== "canceled" && e.error !== "interrupted") diz("Não consegui tocar a voz agora. Tente de novo."); fim(); } };
    lendo = true; cx.classList.add("lendo", "voz"); $("ouvir-t").textContent = "Parar"; $("ouvir").setAttribute("aria-pressed", "true"); anda();
    window.palavraVoz = u; /* o Chrome perde o fim da fala se ninguém guardar o objeto */
    fala.cancel(); fala.speak(u);
  }
  if (!fala || !window.SpeechSynthesisUtterance) $("ouvir").hidden = true; else { fala.getVoices(); $("ouvir").onclick = ouve; }

  /* ===== abas, compartilhar e visibilidade ===== */
  const abas = [$("aba0"), $("aba1")];
  function troca(n, foco) { if (n === aba) return; para(); cx.classList.remove("voz"); diz(""); aba = n; abas.forEach((b, i) => { b.setAttribute("aria-selected", String(i === n)); b.tabIndex = i === n ? 0 : -1; }); $("balao").setAttribute("aria-labelledby", abas[n].id); if (foco) abas[n].focus(); escreve(); veste(); jaLeu = false; comeca(); }
  abas.forEach((b, i) => { b.onclick = () => troca(i); b.onkeydown = e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); troca(1 - i, true); } }; });
  $("manda").onclick = async () => {
    const tx = "Palavra do dia: “" + hoje[1] + "” (" + hoje[0] + ", Bíblia Livre)", url = "https://smashandstash.github.io/smash-and-stash/#palavra";
    try { if (navigator.share) { await navigator.share({ text: tx, url }); return; } } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(tx + "\n" + url); diz("Copiado! Agora é só colar."); } catch (e) { diz("Não foi possível copiar."); }
  };
  confere(); setInterval(confere, 60000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) para(); else confere(); anda(); });
  addEventListener("pagehide", () => { if (fala) fala.cancel(); });
  new IntersectionObserver((L, o) => { if (L.some(x => x.isIntersecting)) { cx.classList.add("perto"); o.disconnect(); } }, { rootMargin: "900px 0px" }).observe(cx);
  new IntersectionObserver(L => { const e = L[L.length - 1].isIntersecting; if (e === visivel) return; visivel = e; anda(); if (e) comeca(); else if (lendo) { para(); cx.classList.remove("voz"); } }, { threshold: .3 }).observe($("cena"));
})();
