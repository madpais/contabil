/**
 * Classe FinancialStatement - Base para demonstrações contábeis
 */
class FinancialStatement {
    constructor(chartOfAccounts, transactions, period) {
        this.chartOfAccounts = chartOfAccounts;
        this.transactions = transactions;
        this.period = period;
        this.generatedAt = new Date();
    }
    
    /**
     * Filtra transações por período
     */
    getTransactionsInPeriod() {
        if (!this.period || !this.period.startDate || !this.period.endDate) {
            return this.transactions;
        }
        
        const startDate = new Date(this.period.startDate);
        const endDate = new Date(this.period.endDate);
        
        return this.transactions.filter(transaction => {
            const transactionDate = new Date(transaction.date);
            return transactionDate >= startDate && transactionDate <= endDate;
        });
    }
    
    /**
     * Calcula saldo de uma conta considerando as transações
     */
    calculateAccountBalance(accountCode) {
        const account = this.chartOfAccounts.getAccount(accountCode);
        if (!account) return 0;
        
        let balance = 0;
        const relevantTransactions = this.getTransactionsInPeriod();
        
        relevantTransactions.forEach(transaction => {
            transaction.entries.forEach(entry => {
                if (entry.accountCode === accountCode) {
                    if (entry.isDebit()) {
                        // Para contas de natureza devedora (Ativo, Despesa)
                        if (['ATIVO', 'DESPESA'].includes(account.type)) {
                            balance += entry.debitAmount;
                        } else {
                            balance -= entry.debitAmount;
                        }
                    } else {
                        // Para contas de natureza credora (Passivo, PL, Receita)
                        if (['PASSIVO', 'PL', 'RECEITA'].includes(account.type)) {
                            balance += entry.creditAmount;
                        } else {
                            balance -= entry.creditAmount;
                        }
                    }
                }
            });
        });
        
        return balance;
    }
    
    /**
     * Formata valor monetário
     */
    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }
    
    /**
     * Formata data
     */
    formatDate(date) {
        return new Date(date).toLocaleDateString('pt-BR');
    }
}

/**
 * Classe BalanceSheet - Balanço Patrimonial
 */
class BalanceSheet extends FinancialStatement {
    constructor(chartOfAccounts, transactions, period) {
        super(chartOfAccounts, transactions, period);
        this.data = this.generate();
    }
    
    generate() {
        const assets = this.generateAssets();
        const liabilities = this.generateLiabilities();
        const equity = this.generateEquity();
        
        return {
            assets,
            liabilities,
            equity,
            totalAssets: assets.total,
            totalLiabilitiesAndEquity: liabilities.total + equity.total,
            isBalanced: Math.abs(assets.total - (liabilities.total + equity.total)) < 0.01
        };
    }
    
    generateAssets() {
        const currentAssets = this.generateAccountGroup('1.1', 'ATIVO CIRCULANTE');
        const nonCurrentAssets = this.generateAccountGroup('1.2', 'ATIVO NÃO CIRCULANTE');
        
        return {
            current: currentAssets,
            nonCurrent: nonCurrentAssets,
            total: currentAssets.total + nonCurrentAssets.total
        };
    }
    
    generateLiabilities() {
        const currentLiabilities = this.generateAccountGroup('2.1', 'PASSIVO CIRCULANTE');
        const nonCurrentLiabilities = this.generateAccountGroup('2.2', 'PASSIVO NÃO CIRCULANTE');
        
        return {
            current: currentLiabilities,
            nonCurrent: nonCurrentLiabilities,
            total: currentLiabilities.total + nonCurrentLiabilities.total
        };
    }
    
    generateEquity() {
        return this.generateAccountGroup('3', 'PATRIMÔNIO LÍQUIDO');
    }
    
    generateAccountGroup(groupCode, groupName) {
        const accounts = this.chartOfAccounts.getAllAccounts()
            .filter(account => account.code.startsWith(groupCode) && account.isAnalytic())
            .map(account => ({
                code: account.code,
                name: account.name,
                balance: this.calculateAccountBalance(account.code)
            }))
            .filter(account => Math.abs(account.balance) > 0.01);
        
        const total = accounts.reduce((sum, account) => sum + account.balance, 0);
        
        return {
            name: groupName,
            accounts,
            total
        };
    }
}

/**
 * Classe IncomeStatement - Demonstração do Resultado do Exercício (DRE)
 */
class IncomeStatement extends FinancialStatement {
    constructor(chartOfAccounts, transactions, period) {
        super(chartOfAccounts, transactions, period);
        this.data = this.generate();
    }
    
    generate() {
        const revenues = this.generateRevenues();
        const expenses = this.generateExpenses();
        const netIncome = revenues.total - expenses.total;
        
        return {
            revenues,
            expenses,
            netIncome,
            isProfit: netIncome > 0
        };
    }
    
    generateRevenues() {
        const operationalRevenues = this.generateAccountGroup('4.1', 'Receitas Operacionais');
        const otherRevenues = this.generateAccountGroup('4.2', 'Outras Receitas');
        
        return {
            operational: operationalRevenues,
            other: otherRevenues,
            total: operationalRevenues.total + otherRevenues.total
        };
    }
    
    generateExpenses() {
        const costs = this.generateAccountGroup('5.1', 'Custos dos Produtos Vendidos');
        const operationalExpenses = this.generateAccountGroup('5.2', 'Despesas Operacionais');
        const financialExpenses = this.generateAccountGroup('5.3', 'Despesas Financeiras');
        
        return {
            costs,
            operational: operationalExpenses,
            financial: financialExpenses,
            total: costs.total + operationalExpenses.total + financialExpenses.total
        };
    }
    
    generateAccountGroup(groupCode, groupName) {
        const accounts = this.chartOfAccounts.getAllAccounts()
            .filter(account => account.code.startsWith(groupCode) && account.isAnalytic())
            .map(account => ({
                code: account.code,
                name: account.name,
                balance: Math.abs(this.calculateAccountBalance(account.code))
            }))
            .filter(account => account.balance > 0.01);
        
        const total = accounts.reduce((sum, account) => sum + account.balance, 0);
        
        return {
            name: groupName,
            accounts,
            total
        };
    }
}

/**
 * Classe CashFlowStatement - Demonstração dos Fluxos de Caixa (DFC)
 */
class CashFlowStatement extends FinancialStatement {
    constructor(chartOfAccounts, transactions, period, method = 'indirect') {
        super(chartOfAccounts, transactions, period);
        this.method = method;
        this.data = this.generate();
    }
    
    generate() {
        if (this.method === 'direct') {
            return this.generateDirectMethod();
        } else {
            return this.generateIndirectMethod();
        }
    }
    
    generateDirectMethod() {
        // Método direto - mostra recebimentos e pagamentos brutos
        const operating = this.generateOperatingCashFlowDirect();
        const investing = this.generateInvestingCashFlow();
        const financing = this.generateFinancingCashFlow();
        
        const netCashFlow = operating.total + investing.total + financing.total;
        
        return {
            method: 'direct',
            operating,
            investing,
            financing,
            netCashFlow
        };
    }
    
    generateIndirectMethod() {
        // Método indireto - ajusta o lucro líquido
        const netIncome = this.calculateNetIncome();
        const operating = this.generateOperatingCashFlowIndirect(netIncome);
        const investing = this.generateInvestingCashFlow();
        const financing = this.generateFinancingCashFlow();
        
        const netCashFlow = operating.total + investing.total + financing.total;
        
        return {
            method: 'indirect',
            netIncome,
            operating,
            investing,
            financing,
            netCashFlow
        };
    }
    
    calculateNetIncome() {
        const incomeStatement = new IncomeStatement(this.chartOfAccounts, this.transactions, this.period);
        return incomeStatement.data.netIncome;
    }
    
    generateOperatingCashFlowDirect() {
        // Simplificado - em um sistema real, seria mais complexo
        const receipts = this.calculateCashReceipts();
        const payments = this.calculateCashPayments();
        
        return {
            name: 'Atividades Operacionais',
            receipts,
            payments,
            total: receipts - payments
        };
    }
    
    generateOperatingCashFlowIndirect(netIncome) {
        // Ajustes ao lucro líquido
        const depreciation = this.calculateDepreciation();
        const workingCapitalChanges = this.calculateWorkingCapitalChanges();
        
        const adjustments = [
            { name: 'Depreciação e Amortização', value: depreciation },
            { name: 'Variação do Capital de Giro', value: workingCapitalChanges }
        ];
        
        const totalAdjustments = adjustments.reduce((sum, adj) => sum + adj.value, 0);
        
        return {
            name: 'Atividades Operacionais',
            netIncome,
            adjustments,
            total: netIncome + totalAdjustments
        };
    }
    
    generateInvestingCashFlow() {
        // Fluxos de investimento (compra/venda de ativos)
        const assetPurchases = this.calculateAssetPurchases();
        const assetSales = this.calculateAssetSales();
        
        return {
            name: 'Atividades de Investimento',
            purchases: assetPurchases,
            sales: assetSales,
            total: assetSales - assetPurchases
        };
    }
    
    generateFinancingCashFlow() {
        // Fluxos de financiamento
        const loanReceipts = this.calculateLoanReceipts();
        const loanPayments = this.calculateLoanPayments();
        const dividendPayments = this.calculateDividendPayments();
        
        return {
            name: 'Atividades de Financiamento',
            loanReceipts,
            loanPayments,
            dividendPayments,
            total: loanReceipts - loanPayments - dividendPayments
        };
    }
    
    // Métodos auxiliares para cálculos específicos
    calculateCashReceipts() {
        // Simplificado - calcular recebimentos de vendas
        return this.calculateAccountBalance('1.1.01.001') + this.calculateAccountBalance('1.1.01.002');
    }
    
    calculateCashPayments() {
        // Simplificado - calcular pagamentos operacionais
        return Math.abs(this.calculateAccountBalance('5.2.01.001')) + 
               Math.abs(this.calculateAccountBalance('5.2.01.002'));
    }
    
    calculateDepreciation() {
        return Math.abs(this.calculateAccountBalance('5.2.01.008'));
    }
    
    calculateWorkingCapitalChanges() {
        // Simplificado - variação em contas do circulante
        return 0; // Implementar cálculo real
    }
    
    calculateAssetPurchases() {
        // Calcular compras de imobilizado
        return 0; // Implementar cálculo real
    }
    
    calculateAssetSales() {
        // Calcular vendas de imobilizado
        return 0; // Implementar cálculo real
    }
    
    calculateLoanReceipts() {
        // Calcular empréstimos recebidos
        return 0; // Implementar cálculo real
    }
    
    calculateLoanPayments() {
        // Calcular pagamentos de empréstimos
        return 0; // Implementar cálculo real
    }
    
    calculateDividendPayments() {
        // Calcular pagamentos de dividendos
        return 0; // Implementar cálculo real
    }
}

/**
 * Classe TrialBalance - Balancete de Verificação
 */
class TrialBalance extends FinancialStatement {
    constructor(chartOfAccounts, transactions, period) {
        super(chartOfAccounts, transactions, period);
        this.data = this.generate();
    }
    
    generate() {
        const accounts = this.chartOfAccounts.getAnalyticAccounts()
            .map(account => {
                const balance = this.calculateAccountBalance(account.code);
                const debitBalance = balance >= 0 ? balance : 0;
                const creditBalance = balance < 0 ? Math.abs(balance) : 0;
                
                return {
                    code: account.code,
                    name: account.name,
                    type: account.type,
                    debitBalance,
                    creditBalance,
                    balance
                };
            })
            .filter(account => Math.abs(account.balance) > 0.01)
            .sort((a, b) => a.code.localeCompare(b.code));
        
        const totalDebits = accounts.reduce((sum, account) => sum + account.debitBalance, 0);
        const totalCredits = accounts.reduce((sum, account) => sum + account.creditBalance, 0);
        
        return {
            accounts,
            totalDebits,
            totalCredits,
            isBalanced: Math.abs(totalDebits - totalCredits) < 0.01
        };
    }
}

/**
 * Classe EquityChangesStatement - Demonstração das Mutações do Patrimônio Líquido (DMPL)
 */
class EquityChangesStatement extends FinancialStatement {
    constructor(chartOfAccounts, transactions, period) {
        super(chartOfAccounts, transactions, period);
        this.data = this.generate();
    }
    
    generate() {
        const equityAccounts = this.chartOfAccounts.getAccountsByType('PL')
            .filter(account => account.isAnalytic());
        
        const movements = equityAccounts.map(account => {
            const initialBalance = 0; // Em um sistema real, seria o saldo inicial
            const currentBalance = this.calculateAccountBalance(account.code);
            const movement = currentBalance - initialBalance;
            
            return {
                account: account.code,
                name: account.name,
                initialBalance,
                movement,
                finalBalance: currentBalance
            };
        });
        
        const totals = {
            initialBalance: movements.reduce((sum, mov) => sum + mov.initialBalance, 0),
            movement: movements.reduce((sum, mov) => sum + mov.movement, 0),
            finalBalance: movements.reduce((sum, mov) => sum + mov.finalBalance, 0)
        };
        
        return {
            movements,
            totals
        };
    }
}