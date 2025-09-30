## Relatório de Design e Desenvolvimento: Gestão de Tarefas (SAPUI5/OpenUI5) 

Este relatório descreve as escolhas de design, os componentes utilizados e a aplicação das diretrizes SAP Fiori no desenvolvimento da interface de usuário (UI) para a aplicação "Gestão de Tarefas".

---

### 1. Escolhas de Design e Padrão Fiori

A aplicação adota o padrão **Worklist/Dashboard**, um modelo Fiori popular para fornecer uma visão geral das tarefas e permitir ações rápidas.

* **Estrutura da Tela:** O layout prioriza a eficiência e a hierarquia da informação:
    1.  **Visão Geral (Top):** **KPI Tiles** para fornecer métricas críticas imediatamente (Tarefas Atrasadas, Hoje, Amanhã).
    2.  **Criação (Meio):** Um **`Panel`** dedicado e em destaque para o formulário de entrada de novas tarefas.
    3.  **Visualização Detalhada (Inferior):** Uma **`Table`** central para listar, buscar e interagir com todas as tarefas.
* **Design Customizado:** Embora utilize a estrutura SAPUI5, o CSS personalizado foi aplicado para conferir uma estética moderna e limpa, usando **sombras sutis**, **gradientes** e **cantos arredondados** em containers e botões, melhorando a experiência visual e a separação de blocos.
* **Responsividade:** O uso do componente **`layout:Grid`** com definições de *span* (`L4 M6 S12`) garante que os KPIs e o formulário se adaptem a *desktop*, *tablet* e *mobile*, aderindo ao princípio Fiori de **Design Adaptável**. A `Table` usa recursos de pop-in para exibir informações completas em telas menores.

---

### 2. Componentes SAPUI5/OpenUI5 Utilizados

A aplicação é construída com componentes essenciais das bibliotecas **`sap.m`** e **`sap.ui.layout`**:

| Componente | Biblioteca | Função na Aplicação |
| :--- | :--- | :--- |
| **`Page`** | `sap.m` | Fornece a estrutura básica e o contexto da tela. |
| **`layout:Grid`** | `sap.ui.layout` | Gerencia o layout responsivo em múltiplos blocos (KPIs, formulário). |
| **`HBox`, `VBox`** | `sap.m` | Organiza o conteúdo com alinhamento flexível (cabeçalho, células da tabela). |
| **`Input`, `Select`, `DatePicker`** | `sap.m` | Captura dados obrigatórios no formulário de criação de tarefas. |
| **`Button`** | `sap.m` | Ação primária (`Criar Tarefa`) utiliza o tipo **`Emphasized`** (ação principal); outras usam `Default`. |
| **`Panel`** | `sap.m` | Agrupa logicamente a criação e a busca/filtro. |
| **`Table`** | `sap.m` | Principal elemento da Worklist, exibe os dados em um formato tabular responsivo. |
| **`ObjectStatus`** | `sap.m` | Exibe a **Prioridade** e o **Status** de forma visualmente clara. |
| **`core:Icon`** | `sap.ui.core` | Utiliza **SAP Icons** padronizados para consistência visual. |

---

### 3. Aplicação das Diretrizes Fiori (UX)

As escolhas de design e codificação priorizaram os seguintes princípios Fiori:

* **Informação Essencial:** Os **KPI Tiles** e os **KPI Badges** no painel fornecem métricas em tempo real , permitindo que o usuário identifique e atue nas tarefas mais críticas imediatamente.
* **Cores Semânticas:** O componente **`ObjectStatus`** é acionado por um *formatter* no Controller (JS) que mapeia o valor textual da Prioridade ("Alta", "Crítica") e do Status ("Pendente", "Concluída") para os **Estados Semânticos Fiori** (`Error`, `Warning`, `Success`), comunicando o significado do dado de forma universal e clara.
* **Ação no Contexto:** As ações de **Marcar como Concluída/Pendente** e **Excluir** são apresentadas diretamente em cada item da `Table` (`ColumnListItem`), minimizando a necessidade de navegação e acelerando o *workflow* do usuário.
* **Feedback e Usabilidade:** O Controller implementa rotinas para **validação de campos obrigatórios**, **`MessageToast`** para feedback leve (sucesso ao criar), e **`MessageBox`** para confirmação de ações destrutivas (excluir), garantindo uma experiência previsível e segura. Além disso, a submissão do formulário via **tecla Enter** (`_attachEnterKeyListener`) melhora a velocidade de entrada de dados.