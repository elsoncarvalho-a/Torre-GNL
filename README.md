Torre Operacional GNL — Dashboard Executivo
Painel web responsivo alimentado pela planilha Torre Operacional Petro - Dashboard Alta Gestao.xlsx.
Conteúdo
composição executiva 16:9 baseada no mockup de referência;
identidade visual e fotografia de frota fornecidas pela Minas Port;
18 indicadores derivados das abas Premissas e Indicadores;
cinco cenários de sensibilidade de preço GNL/Diesel;
economia por km, economia total e potencial anual;
autonomia, capacidade do tanque e diesel equivalente;
emissão estimada de GNL, meta e status executivo;
ações recomendadas, responsáveis e lacunas de governança;
publicação automática pelo GitHub Pages.
Viagens, CT-es e tempos de ciclo foram retirados porque esses campos não existem na planilha fornecida.
Atualização
O conversor importar_excel.mjs lê a planilha e gera o arquivo dados.js, utilizado pela página. Consulte ATUALIZAR-PELO-EXCEL.md.
Publicação no GitHub Pages
Envie os arquivos desta pasta ao repositório.
Acesse Settings > Pages.
Selecione GitHub Actions como fonte.
O fluxo em .github/workflows/pages.yml publicará a página.
Estrutura
.
├── .github/workflows/pages.yml
├── assets/painel-referencia.png
├── ATUALIZAR-PELO-EXCEL.md
├── dados.js
├── importar_excel.mjs
├── index.html
├── script.js
└── styles.css
Atualizacao automatica via Google Sheets
O dashboard agora tenta carregar automaticamente a aba publicada no Google Sheets em formato CSV:
https://docs.google.com/spreadsheets/d/e/2PACX-1vSZVFrMhHyHomcj_9lNVaX6LCH-jMhAtubakhXnVG-gbRGvT--XPaKtwIO04fVAAA/pub?gid=1776941332&single=true&output=csv
Quando a planilha publicada for atualizada, basta recarregar o dashboard para buscar os novos dados.

<!-- Pages redeploy 2026-08-06 -->


Revisão visual e fechamento mensal — homologação local
----------------------------------------------------
O seletor de mês/ano fica em uma faixa própria. O comparativo mensal ocupa uma seção independente, com seis gráficos e tabela com a primeira coluna fixa durante a rolagem. Os painéis usam alturas dinâmicas.

Para extrair um mês, selecione a competência no topo e clique em “Exportar mês em Excel”. Quando existe fechamento correspondente, o seletor do ciclo por viagem também acompanha a seleção do topo. A extração inclui resumo, referência financeira PetroRec, indicadores originais GNL e viagens de referência. Outubro/2026 também inclui as sete abas do arquivo recebido. São cópias de valores para análise; a planilha original, com sua formatação e fórmulas, pode ser baixada no fechamento de outubro.

Referência financeira: https://paulogrupominasport.github.io/dashboard-PetroRec/
O módulo monthly-finance.js consulta os dados JSON declarados no HTML público da referência, sem executar código remoto e sem alterar a integração Google Sheets da Torre. Apenas fechamentos publicados são considerados. A referência é consultada na abertura/recarregamento, pelo botão de atualização e a cada 60 minutos enquanto a página estiver aberta. Incluir CT-e na planilha de viagens não publica, por si só, um fechamento financeiro. A cópia em data/petrorec-reference.json permite consulta quando a origem estiver indisponível; a interface mostra a data da cópia e a falha de atualização. Mudanças no formato do site de referência podem exigir adaptação do leitor.

Aquisição de GNL do PetroRec e consumo direto da Torre continuam identificados separadamente. O resultado financeiro PetroRec é anterior ao IR/CSLL. Campos pendentes permanecem vazios, sem conversão automática para zero. As diferenças entre a planilha recebida e a referência online são preservadas por origem.

Os novos períodos aparecem no seletor quando disponibilizados no catálogo original da Torre e na referência financeira quando publicados no PetroRec. Dados complementares de outro mês não são inferidos a partir do anexo de outubro.

A biblioteca SheetJS de exportação está em vendor/, com a licença correspondente, para permitir download sem depender de um CDN em tempo de execução.

Esta revisão não foi enviada ao GitHub e não foi publicada. Os arquivos de rollback e o relatório de homologação acompanham a entrega. Não enviar para a branch de publicação antes da homologação.
