# Documento de Design - Sistema Contábil Completo

## Visão Geral

O sistema contábil será desenvolvido como uma Single Page Application (SPA) usando HTML5, CSS3 e JavaScript vanilla (ES6+). A arquitetura seguirá o padrão MVC (Model-View-Controller) com persistência local usando localStorage do navegador. O sistema implementará todos os princípios contábeis fundamentais e gerará as demonstrações financeiras obrigatórias.

## Arquitetura

### Arquitetura Geral
```
┌─────────────────────────────────────────────────────────────┐
│                    CAMADA DE APRESENTAÇÃO                   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────────┐ │
│  │   Dashboard │ │  Lançamentos│ │    Demonstrações        │ │
│  │             │ │             │ │                         │ │
│  └─────────────┘ └─────────────┘ └─────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                   CAMADA DE CONTROLE                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────────┐ │
│  │ Transaction │ │   Report    │ │      Account            │ │
│  │ Controller  │ │ Controller  │ │    Controller           │ │
│  └─────────────┘ └─────────────┘ └─────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                    CAMADA DE MODELO                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────────┐ │
│  │ Transaction │ │   Account   │ │      ChartOfAccounts    │ │
│  │    Model    │ │    Model    │ │        Model            │ │
│  └─────────────┘ └─────────────┘ └─────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                 CAMADA DE PERSISTÊNCIA                      │
│              ┌─────────────────────────────┐                │
│              │        LocalStorage         │                │
│              │         Manager             │                │
│              └─────────────────────────────┘                │
└─────────────────────────────────────────────────────────────┘
```

### Estrutura de Arquivos
```
sistema-contabil/
├── index.html
├── css/
│   ├── main.css
│   ├── components.css
│   └── reports.css
├── js/
│   ├── models/
│   │   ├── Account.js
│   │   ├── Transaction.js
│   │   ├── ChartOfAccounts.js
│   │   └── FinancialStatement.js
│   ├── controllers/
│   │   ├── TransactionController.js
│   │   ├── AccountController.js
│   │   └── ReportController.js
│   ├── views/
│   │   ├── DashboardView.js
│   │   ├── TransactionView.js
│   │   └── ReportView.js
│   ├── services/
│   │   ├── StorageService.js
│   │   ├── ValidationService.js
│   │   └── CalculationService.js
│   ├── utils/
│   │   ├── DateUtils.js
│   │   ├── NumberUtils.js
│   │   └── PDFGenerator.js
│   └── app.js
└── assets/
    ├── icons/
    └── templates/
```

## Componentes e Interfaces

### 1. Modelos de Dados

#### Account Model
```javascript
class Account {
  constructor(code, name, type, parentCode = null) {
    this.code = code;           // Código da conta (ex: "1.1.01.001")
    this.name = name;           // Nome da conta
    this.type = type;           // ATIVO, PASSIVO, PL, RECEITA, DESPESA
    this.parentCode = parentCode; // Conta pai na hierarquia
    this.balance = 0;           // Saldo atual
    this.isActive = true;       // Conta ativa/inativa
    this.createdAt = new Date();
  }
}
```

#### Transaction Model
```javascript
class Transaction {
  constructor(date, description, entries) {
    this.id = this.generateId();
    this.date = date;           // Data do lançamento
    this.description = description; // Histórico
    this.entries = entries;     // Array de lançamentos (débito/crédito)
    this.totalDebit = 0;        // Total de débitos
    this.totalCredit = 0;       // Total de créditos
    this.isBalanced = false;    // Partidas dobradas balanceadas
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}
```

#### Entry Model
```javascript
class Entry {
  constructor(accountCode, debitAmount = 0, creditAmount = 0) {
    this.accountCode = accountCode;
    this.debitAmount = debitAmount;
    this.creditAmount = creditAmount;
  }
}
```

### 2. Controladores

#### TransactionController
- Gerencia criação, edição e exclusão de lançamentos
- Valida partidas dobradas
- Atualiza saldos das contas automaticamente
- Implementa regime de competência

#### AccountController  
- Gerencia plano de contas
- Calcula saldos e movimentações
- Implementa hierarquia de contas
- Controla ativação/desativação de contas

#### ReportController
- Gera todas as demonstrações contábeis
- Implementa cálculos de ajustes periódicos
- Gera balancetes e relatórios gerenciais
- Exporta relatórios em PDF

### 3. Serviços

#### StorageService
```javascript
class StorageService {
  static save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }
  
  static load(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }
  
  static backup() {
    // Exporta todos os dados em JSON
  }
  
  static restore(jsonData) {
    // Importa dados do backup
  }
}
```

#### ValidationService
- Valida formato de contas
- Verifica partidas dobradas
- Valida datas e valores
- Implementa regras de negócio contábeis

#### CalculationService
- Calcula depreciação automática
- Processa ajustes de competência
- Calcula indicadores financeiros
- Gera totalizações para relatórios

## Modelos de Dados

### Estrutura do Plano de Contas
```javascript
const CHART_OF_ACCOUNTS = {
  "1": { name: "ATIVO", type: "ATIVO" },
  "1.1": { name: "ATIVO CIRCULANTE", type: "ATIVO", parent: "1" },
  "1.1.01": { name: "Disponível", type: "ATIVO", parent: "1.1" },
  "1.1.01.001": { name: "Caixa", type: "ATIVO", parent: "1.1.01" },
  "1.1.01.002": { name: "Bancos", type: "ATIVO", parent: "1.1.01" },
  "1.1.02": { name: "Realizável a Curto Prazo", type: "ATIVO", parent: "1.1" },
  "1.1.02.001": { name: "Duplicatas a Receber", type: "ATIVO", parent: "1.1.02" },
  "1.1.03": { name: "Estoques", type: "ATIVO", parent: "1.1" },
  "1.1.03.001": { name: "Mercadorias", type: "ATIVO", parent: "1.1.03" },
  
  "1.2": { name: "ATIVO NÃO CIRCULANTE", type: "ATIVO", parent: "1" },
  "1.2.01": { name: "Realizável a Longo Prazo", type: "ATIVO", parent: "1.2" },
  "1.2.02": { name: "Investimentos", type: "ATIVO", parent: "1.2" },
  "1.2.03": { name: "Imobilizado", type: "ATIVO", parent: "1.2" },
  "1.2.03.001": { name: "Móveis e Utensílios", type: "ATIVO", parent: "1.2.03" },
  "1.2.03.002": { name: "(-) Depreciação Acumulada", type: "ATIVO", parent: "1.2.03" },
  
  "2": { name: "PASSIVO", type: "PASSIVO" },
  "2.1": { name: "PASSIVO CIRCULANTE", type: "PASSIVO", parent: "2" },
  "2.1.01": { name: "Fornecedores", type: "PASSIVO", parent: "2.1" },
  "2.1.02": { name: "Salários a Pagar", type: "PASSIVO", parent: "2.1" },
  
  "2.2": { name: "PASSIVO NÃO CIRCULANTE", type: "PASSIVO", parent: "2" },
  "2.2.01": { name: "Financiamentos", type: "PASSIVO", parent: "2.2" },
  
  "3": { name: "PATRIMÔNIO LÍQUIDO", type: "PL" },
  "3.1": { name: "Capital Social", type: "PL", parent: "3" },
  "3.2": { name: "Lucros Acumulados", type: "PL", parent: "3" },
  
  "4": { name: "RECEITAS", type: "RECEITA" },
  "4.1": { name: "Receitas Operacionais", type: "RECEITA", parent: "4" },
  "4.1.01": { name: "Vendas", type: "RECEITA", parent: "4.1" },
  
  "5": { name: "DESPESAS", type: "DESPESA" },
  "5.1": { name: "Despesas Operacionais", type: "DESPESA", parent: "5" },
  "5.1.01": { name: "Salários", type: "DESPESA", parent: "5.1" },
  "5.1.02": { name: "Depreciação", type: "DESPESA", parent: "5.1" }
};
```

### Estrutura de Dados no LocalStorage
```javascript
const STORAGE_KEYS = {
  ACCOUNTS: 'contabil_accounts',
  TRANSACTIONS: 'contabil_transactions', 
  SETTINGS: 'contabil_settings',
  BACKUP: 'contabil_backup'
};
```

## Tratamento de Erros

### Estratégia de Validação
1. **Validação Client-Side**: Validação em tempo real durante entrada de dados
2. **Validação de Negócio**: Regras contábeis específicas (partidas dobradas, etc.)
3. **Tratamento de Exceções**: Try-catch para operações críticas
4. **Mensagens de Erro**: Feedback claro e orientativo para o usuário

### Tipos de Erro
```javascript
const ERROR_TYPES = {
  VALIDATION: 'validation_error',
  BUSINESS_RULE: 'business_rule_error', 
  STORAGE: 'storage_error',
  CALCULATION: 'calculation_error'
};
```

## Estratégia de Testes

### Testes Unitários
- Validação de modelos de dados
- Testes de cálculos contábeis
- Validação de regras de negócio
- Testes de persistência

### Testes de Integração
- Fluxo completo de lançamentos
- Geração de demonstrações
- Backup e restauração
- Validação de partidas dobradas

### Testes de Interface
- Responsividade em diferentes dispositivos
- Usabilidade dos formulários
- Navegação entre telas
- Exportação de relatórios

## Funcionalidades Principais

### 1. Dashboard
- Resumo da situação financeira
- Indicadores principais (liquidez, rentabilidade)
- Gráficos de evolução patrimonial
- Alertas e notificações

### 2. Lançamentos Contábeis
- Formulário de lançamento com validação
- Busca e filtros avançados
- Edição e exclusão com auditoria
- Lançamentos automáticos (depreciação, ajustes)

### 3. Demonstrações Contábeis
- Balanço Patrimonial
- DRE (Demonstração do Resultado)
- DMPL (Demonstração das Mutações do PL)
- DFC (Demonstração dos Fluxos de Caixa) - métodos direto e indireto
- Balancetes de verificação

### 4. Relatórios Gerenciais
- Análise horizontal e vertical
- Indicadores de liquidez, rentabilidade e endividamento
- Relatórios customizáveis por período
- Gráficos e visualizações

### 5. Configurações
- Gestão do plano de contas
- Parâmetros de depreciação
- Backup e restauração
- Configurações de empresa