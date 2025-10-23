# Testes Unitários - Sistema Contábil

Este diretório contém os testes unitários para os modelos de dados do sistema contábil. Os testes validam as funcionalidades principais conforme os requisitos especificados.

## Estrutura dos Testes

### 📁 Arquivos de Teste

- **`TestFramework.js`** - Framework simples de testes com funções de asserção
- **`AccountTest.js`** - Testes para a classe Account
- **`TransactionTest.js`** - Testes para as classes Transaction e Entry  
- **`ChartOfAccountsTest.js`** - Testes para a classe ChartOfAccounts
- **`TestRunner.js`** - Executor que roda todos os testes e gera relatórios

### 🌐 Interface Web

- **`test-runner.html`** - Interface web para executar os testes no navegador

## Como Executar os Testes

### Opção 1: Interface Web (Recomendado)

1. Abra o arquivo `test-runner.html` no navegador
2. Clique em "Executar Todos os Testes"
3. Visualize os resultados na interface
4. Salve o relatório se necessário

### Opção 2: Console do Navegador

1. Abra o arquivo `index.html` do sistema principal
2. Abra o console do navegador (F12)
3. Execute os comandos:

```javascript
// Carregar scripts de teste (se não estiverem carregados)
const scripts = [
    'js/tests/TestFramework.js',
    'js/tests/AccountTest.js', 
    'js/tests/TransactionTest.js',
    'js/tests/ChartOfAccountsTest.js',
    'js/tests/TestRunner.js'
];

// Executar todos os testes
runAllTests().then(results => {
    console.log('Testes concluídos:', results);
});
```

## Cobertura dos Testes

### 🏦 Account Model Tests

**Validações testadas:**
- ✅ Criação de contas válidas
- ✅ Validação de códigos hierárquicos
- ✅ Validação de tipos de conta
- ✅ Cálculo de níveis hierárquicos
- ✅ Identificação de contas sintéticas/analíticas
- ✅ Atualização e definição de saldos
- ✅ Identificação de natureza do saldo (devedor/credor)
- ✅ Ativação/desativação de contas
- ✅ Serialização/deserialização JSON
- ✅ Formatação de valores monetários
- ✅ Clonagem e comparação de contas

**Requisitos atendidos:** 1.4, 1.1

### 💰 Transaction Model Tests

**Validações testadas:**
- ✅ Criação de lançamentos (Entry) válidos
- ✅ Validação de partidas dobradas
- ✅ Rejeição de valores negativos
- ✅ Arredondamento para 2 casas decimais
- ✅ Criação de transações balanceadas
- ✅ Rejeição de transações não balanceadas
- ✅ Validação de descrições e datas
- ✅ Prevenção de contas duplicadas
- ✅ Manipulação de lançamentos (adicionar/remover)
- ✅ Cálculos de totais e diferenças
- ✅ Consultas por conta específica
- ✅ Formatação de valores e datas
- ✅ Serialização/deserialização JSON
- ✅ Tolerância para arredondamento

**Requisitos atendidos:** 1.1, 1.2, 6.2

### 📊 Chart of Accounts Tests

**Validações testadas:**
- ✅ Inicialização com plano padrão brasileiro
- ✅ Adição/remoção de contas
- ✅ Validação de hierarquia
- ✅ Consultas por código, tipo e hierarquia
- ✅ Busca por nome e código
- ✅ Estrutura hierárquica
- ✅ Cálculos de totais por tipo
- ✅ Validação de integridade
- ✅ Serialização/deserialização JSON
- ✅ Geração de resumos
- ✅ Conformidade com padrões brasileiros
- ✅ Contas de depreciação e dedução

**Requisitos atendidos:** 1.4, 6.1

## Métricas de Qualidade

### 📈 Cobertura Esperada
- **Modelos de dados:** 100% das funções públicas
- **Validações de negócio:** Todas as regras contábeis
- **Serialização:** Todos os formatos JSON
- **Cálculos:** Todas as operações matemáticas

### 🎯 Critérios de Aprovação
- Taxa de sucesso: 100%
- Tempo de execução: < 5 segundos
- Sem vazamentos de memória
- Compatibilidade com navegadores modernos

## Tipos de Teste Implementados

### ✅ Testes de Validação
- Validação de entrada de dados
- Regras de negócio contábeis
- Formato de códigos de conta
- Partidas dobradas

### ✅ Testes de Cálculo
- Saldos de contas
- Totalizações de transações
- Diferenças de balanceamento
- Arredondamentos monetários

### ✅ Testes de Serialização
- Conversão para/de JSON
- Preservação de dados
- Reconstrução de objetos
- Integridade de tipos

### ✅ Testes de Estrutura
- Hierarquia de contas
- Relacionamentos pai-filho
- Integridade referencial
- Navegação na árvore

## Relatórios de Teste

Os testes geram relatórios detalhados contendo:

- **Resumo geral:** Total, aprovados, falharam, taxa de sucesso
- **Resultados por suíte:** Detalhamento por modelo
- **Lista de erros:** Descrição completa dos problemas
- **Métricas de tempo:** Duração da execução
- **Ambiente:** Informações do navegador/sistema

## Manutenção dos Testes

### 🔄 Quando Atualizar
- Após modificações nos modelos de dados
- Ao adicionar novas funcionalidades
- Quando requisitos mudarem
- Para correção de bugs

### 📝 Como Adicionar Novos Testes
1. Identifique a funcionalidade a testar
2. Adicione o teste na suíte apropriada
3. Use as funções Assert para validação
4. Execute e verifique se passa
5. Documente o propósito do teste

### 🐛 Depuração de Falhas
1. Execute os testes individualmente
2. Verifique as mensagens de erro
3. Use console.log para debug
4. Valide os dados de entrada
5. Confirme as expectativas

## Integração Contínua

Para integração com sistemas de CI/CD:

```bash
# Executar testes via linha de comando (requer Node.js)
node run-tests.js

# Ou via navegador headless (requer Puppeteer/Selenium)
# Implementação específica dependente do ambiente
```

## Limitações Conhecidas

- Testes executam apenas no navegador ou Node.js
- Não há testes de performance automatizados
- Cobertura de código não é medida automaticamente
- Testes de interface não estão incluídos

## Próximos Passos

- [ ] Adicionar testes de performance
- [ ] Implementar medição de cobertura
- [ ] Criar testes de integração
- [ ] Adicionar testes de interface
- [ ] Automatizar execução em CI/CD