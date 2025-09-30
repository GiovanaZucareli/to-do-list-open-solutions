# Sistema de Gestão de Tarefas - SAP UI5

Sistema moderno e intuitivo para gestão de tarefas construído com SAP UI5, oferecendo uma interface Fiori completa para monitoramento e organização de atividades.

## Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Configuração](#instalação-e-configuração)
- [Como Executar](#como-executar)

---

## Sobre o Projeto

O **Sistema de Gestão de Tarefas** é uma aplicação web desenvolvida com SAP UI5 que permite aos usuários criar, monitorar e gerenciar suas tarefas de forma eficiente. Com uma interface moderna e intuitiva seguindo os princípios do SAP Fiori, o sistema oferece:

- Dashboard com KPIs em tempo real
- Gestão completa de tarefas (CRUD)
- Filtros avançados
- Design responsivo

---

## Funcionalidades

### 📊 Dashboard de KPIs
- **Tarefas Atrasadas**: Visualização de tarefas vencidas
- **Tarefas para Hoje**: Foco nas atividades do dia
- **Tarefas para Amanhã**: Planejamento futuro
- Indicadores de tendência comparativa

### ➕ Criação de Tarefas
- Formulário intuitivo com validação em tempo real
- Campos obrigatórios claramente identificados
- Níveis de prioridade (Baixa, Média, Alta, Crítica)
- Máscara de entrada para datas (dd/mm/aaaa)

### 🔍 Busca e Filtros
- Busca em tempo real por descrição
- Filtros por status (Todas, Pendentes, Concluídas)
- Filtros por prioridade
- Contador de tarefas filtradas

### 📝 Gerenciamento de Tarefas
- Lista organizada com ordenação por data
- Marcar/desmarcar tarefas como concluídas
- Exclusão de tarefas com confirmação
- Indicadores visuais de estado e prioridade

---

## Tecnologias Utilizadas

### Core
- **SAP UI5** - Framework principal
- **JavaScript** - Linguagem de programação
- **HTML5** - Estrutura
- **CSS3** - Estilização

### Bibliotecas SAP UI5
- `sap.m` - Controles mobile/responsivos
- `sap.ui.core.mvc` - Padrão MVC
- `sap.ui.layout` - Layouts responsivos
- `sap.ui.model.json` - JSON Model para dados

---

## Estrutura do Projeto

```
gestao-tarefas-ui5/
│
├── webapp/
│   ├── controller/
│   │   └── View1.controller.js      # Controller principal
│   │
│   ├── view/
│   │   ├── View1.view.xml           # View principal
│   │   └── FilterDialog.fragment.xml # Fragmento de filtros
│   │
│   ├── css/
│   │   └── style.css                # Estilos customizados
│   │
│   ├── manifest.json                # Configuração da aplicação
│   ├── Component.js                 # Componente raiz
│   └── index.html                   # Página inicial
│
├── package.json                     # Dependências do projeto
└── README.md                        # Este arquivo
```

---

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** - [Download](https://nodejs.org/)
- **Git** - [Download](https://git-scm.com/)
- **Navegador** (Chrome ou Edge)

### Verificar instalações

```bash
node --version
npm --version
git --version
```

---

## Instalação e Configuração

### 1. Clonar o Repositório

```bash
git clone https://github.com/GiovanaZucareli/to-do-list-open-solutions.git
cd to-do-list-open-solutions
```

### 2. Instalar Dependências

```bash
npm install
```
---

## Como Executar

Após a [Instalação e Configuração](#instalação-e-configuração), execute o projeto com o comando de inicialização padrão:

```bash
npm start
```
---

## 📚 Recursos Adicionais

- [Documentação SAP UI5](https://ui5.sap.com/)
- [Fiori Design Guidelines](https://experience.sap.com/fiori-design-web/)
- [SAP UI5 Icon Explorer](https://ui5.sap.com/test-resources/sap/m/demokit/iconExplorer/webapp/index.html)

---

**Desenvolvido com ❤️ usando SAP UI5**
