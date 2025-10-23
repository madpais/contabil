/**
 * Controlador para gestão de transações contábeis
 * Implementa CRUD e validações de partidas dobradas
 */
class TransactionController {
    constructor() {
        this.transactions = [];
        this.chartOfAccounts = null;
        this.loadTransactions();
    }
    
    /**
     * Inicializa o controlador com plano de contas
     */
    initialize(chartOfAccounts) {
        this.chartOfAccounts = chartOfAccounts;
    }
    
    /**
     * Carrega transações do localStorage
     */
    loadTransactions() {
        try {
            const data = StorageService.load(StorageService.STORAGE_KEYS.TRANSACTIONS);
            if (data && Array.isArray(data)) {
                this.transactions = data.map(transactionData => 
                    Transaction.fromJSON(transactionData)
                );
            }
        } catch (error) {
            console.error('Erro ao carregar transações:', error);
            this.transactions = [];
        }
    }
    
    /**
     * Salva transações no localStorage
     */
    saveTransactions() {
        try {
            const data = this.transactions.map(transaction => transaction.toJSON());
            StorageService.save(StorageService.STORAGE_KEYS.TRANSACTIONS, data);
            return true;
        } catch (error) {
            console.error('Erro ao salvar transações:', error);
            throw new Error(`Falha ao salvar transações: ${error.message}`);
        }
    }
    
    /**
     * Cria nova transação
     */
    create(date, description, entries) {
        try {
            // Criar transação
            const transaction = new Transaction(date, description, entries);
            
            // Validar transação
            const validation = ValidationService.validateTransaction(transaction);
            if (!validation.valid) {
                throw new Error(`Transação inválida: ${validation.errors.join(', ')}`);
            }
            
            // Validar se contas existem
            this.validateAccountsExist(transaction.entries);
            
            // Adicionar à lista
            this.transactions.push(transaction);
            
            // Atualizar saldos das contas
            this.updateAccountBalances(transaction, 'add');
            
            // Salvar
            this.saveTransactions();
            
            return {
                success: true,
                transaction: transaction,
                warnings: validation.warnings
            };
            
        } catch (error) {
            console.error('Erro ao criar transação:', error);
            throw new Error(`Falha ao criar transação: ${error.message}`);
        }
    }
    
    /**
     * Atualiza transação existente
     */
    update(transactionId, date, description, entries) {
        try {
            // Encontrar transação
            const index = this.transactions.findIndex(t => t.id === transactionId);
            if (index === -1) {
                throw new Error('Transação não encontrada');
            }
            
            const oldTransaction = this.transactions[index];
            
            // Criar nova versão da transação
            const updatedTransaction = new Transaction(date, description, entries);
            updatedTransaction.id = transactionId;
            updatedTransaction.createdAt = oldTransaction.createdAt;
            
            // Validar transação
            const validation = ValidationService.validateTransaction(updatedTransaction);
            if (!validation.valid) {
                throw new Error(`Transação inválida: ${validation.errors.join(', ')}`);
            }
            
            // Validar se contas existem
            this.validateAccountsExist(updatedTransaction.entries);
            
            // Reverter saldos da transação antiga
            this.updateAccountBalances(oldTransaction, 'remove');
            
            // Aplicar saldos da transação nova
            this.updateAccountBalances(updatedTransaction, 'add');
            
            // Substituir na lista
            this.transactions[index] = updatedTransaction;
            
            // Salvar
            this.saveTransactions();
            
            return {
                success: true,
                transaction: updatedTransaction,
                warnings: validation.warnings
            };
            
        } catch (error) {
            console.error('Erro ao atualizar transação:', error);
            throw new Error(`Falha ao atualizar transação: ${error.message}`);
        }
    }
    
    /**
     * Remove transação
     */
    delete(transactionId) {
        try {
            // Encontrar transação
            const index = this.transactions.findIndex(t => t.id === transactionId);
            if (index === -1) {
                throw new Error('Transação não encontrada');
            }
            
            const transaction = this.transactions[index];
            
            // Reverter saldos das contas
            this.updateAccountBalances(transaction, 'remove');
            
            // Remover da lista
            this.transactions.splice(index, 1);
            
            // Salvar
            this.saveTransactions();
            
            return {
                success: true,
                deletedTransaction: transaction
            };
            
        } catch (error) {
            console.error('Erro ao remover transação:', error);
            throw new Error(`Falha ao remover transação: ${error.message}`);
        }
    }
    
    /**
     * Busca transação por ID
     */
    findById(transactionId) {
        return this.transactions.find(t => t.id === transactionId) || null;
    }
    
    /**
     * Lista todas as transações
     */
    getAll() {
        return [...this.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    
    /**
     * Filtra transações por período
     */
    getByPeriod(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        return this.transactions.filter(transaction => {
            const transactionDate = new Date(transaction.date);
            return transactionDate >= start && transactionDate <= end;
        }).sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    
    /**
     * Busca transações por descrição
     */
    searchByDescription(query) {
        const searchTerm = query.toLowerCase();
        return this.transactions.filter(transaction =>
            transaction.description.toLowerCase().includes(searchTerm)
        ).sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    
    /**
     * Busca transações que envolvem uma conta específica
     */
    getByAccount(accountCode) {
        return this.transactions.filter(transaction =>
            transaction.involvesAccount(accountCode)
        ).sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    
    /**
     * Valida se todas as contas dos lançamentos existem
     */
    validateAccountsExist(entries) {
        if (!this.chartOfAccounts) {
            throw new Error('Plano de contas não inicializado');
        }
        
        const missingAccounts = [];
        
        entries.forEach(entry => {
            if (!this.chartOfAccounts.hasAccount(entry.accountCode)) {
                missingAccounts.push(entry.accountCode);
            }
        });
        
        if (missingAccounts.length > 0) {
            throw new Error(`Contas não encontradas: ${missingAccounts.join(', ')}`);
        }
    }
    
    /**
     * Atualiza saldos das contas afetadas pela transação
     */
    updateAccountBalances(transaction, operation) {
        if (!this.chartOfAccounts) {
            console.warn('Plano de contas não inicializado - saldos não atualizados');
            return;
        }
        
        transaction.entries.forEach(entry => {
            const account = this.chartOfAccounts.getAccount(entry.accountCode);
            if (!account) {
                console.warn(`Conta ${entry.accountCode} não encontrada`);
                return;
            }
            
            let balanceChange = 0;
            
            if (entry.isDebit()) {
                // Para contas de natureza devedora (Ativo, Despesa)
                if (['ATIVO', 'DESPESA'].includes(account.type)) {
                    balanceChange = entry.debitAmount;
                } else {
                    balanceChange = -entry.debitAmount;
                }
            } else {
                // Para contas de natureza credora (Passivo, PL, Receita)
                if (['PASSIVO', 'PL', 'RECEITA'].includes(account.type)) {
                    balanceChange = entry.creditAmount;
                } else {
                    balanceChange = -entry.creditAmount;
                }
            }
            
            // Aplicar ou reverter a mudança
            if (operation === 'add') {
                account.updateBalance(balanceChange);
            } else if (operation === 'remove') {
                account.updateBalance(-balanceChange);
            }
        });
        
        // Salvar plano de contas atualizado
        try {
            StorageService.save(StorageService.STORAGE_KEYS.ACCOUNTS, this.chartOfAccounts.toJSON());
        } catch (error) {
            console.error('Erro ao salvar saldos atualizados:', error);
        }
    }
    
    /**
     * Gera lançamento automático de depreciação
     */
    generateDepreciationEntry(asset, month, year) {
        try {
            // Calcular depreciação
            const depreciation = CalculationService.calculateDepreciation(asset);
            
            if (depreciation.errors.length > 0) {
                throw new Error(`Erro no cálculo de depreciação: ${depreciation.errors.join(', ')}`);
            }
            
            if (depreciation.monthlyDepreciation <= 0) {
                return null; // Nada a depreciar
            }
            
            // Criar lançamento de depreciação
            const date = new Date(year, month - 1, 1); // Primeiro dia do mês
            const description = `Depreciação mensal - ${asset.name}`;
            
            const entries = [
                new Entry('5.2.01.008', depreciation.monthlyDepreciation, 0), // Despesa de Depreciação
                new Entry('1.2.03.006', 0, depreciation.monthlyDepreciation)  // Depreciação Acumulada
            ];
            
            return this.create(date, description, entries);
            
        } catch (error) {
            console.error('Erro ao gerar lançamento de depreciação:', error);
            throw new Error(`Falha ao gerar depreciação: ${error.message}`);
        }
    }
    
    /**
     * Gera lançamentos de ajuste de competência
     */
    generateAccrualAdjustments(period) {
        try {
            const adjustments = CalculationService.calculateAccrualAdjustments(this.transactions, period);
            const generatedTransactions = [];
            
            // Processar cada tipo de ajuste
            ['deferredRevenues', 'deferredExpenses', 'accruedRevenues', 'accruedExpenses'].forEach(adjustmentType => {
                adjustments[adjustmentType].forEach(adjustment => {
                    const entries = this.createAdjustmentEntries(adjustment, adjustmentType);
                    if (entries.length > 0) {
                        const transaction = this.create(
                            period.endDate,
                            adjustment.description,
                            entries
                        );
                        generatedTransactions.push(transaction);
                    }
                });
            });
            
            return {
                success: true,
                adjustments: adjustments,
                generatedTransactions: generatedTransactions
            };
            
        } catch (error) {
            console.error('Erro ao gerar ajustes de competência:', error);
            throw new Error(`Falha ao gerar ajustes: ${error.message}`);
        }
    }
    
    /**
     * Cria lançamentos para ajustes de competência
     */
    createAdjustmentEntries(adjustment, adjustmentType) {
        const entries = [];
        
        switch (adjustmentType) {
            case 'deferredRevenues':
                // Débito: Receita Diferida (Passivo)
                // Crédito: Receita (Resultado)
                entries.push(new Entry(adjustment.accountCode, adjustment.amount, 0));
                entries.push(new Entry('4.1.01.001', 0, adjustment.amount));
                break;
                
            case 'deferredExpenses':
                // Débito: Despesa (Resultado)
                // Crédito: Despesa Diferida (Ativo)
                entries.push(new Entry('5.2.01.001', adjustment.amount, 0));
                entries.push(new Entry(adjustment.accountCode, 0, adjustment.amount));
                break;
                
            case 'accruedRevenues':
                // Débito: Receita a Receber (Ativo)
                // Crédito: Receita (Resultado)
                entries.push(new Entry('1.1.02.005', adjustment.amount, 0));
                entries.push(new Entry('4.1.01.001', 0, adjustment.amount));
                break;
                
            case 'accruedExpenses':
                // Débito: Despesa (Resultado)
                // Crédito: Despesa a Pagar (Passivo)
                entries.push(new Entry('5.2.01.001', adjustment.amount, 0));
                entries.push(new Entry('2.1.06.001', 0, adjustment.amount));
                break;
        }
        
        return entries;
    }
    
    /**
     * Encerra exercício contábil
     */
    closeExercise(year) {
        try {
            const closingTransactions = [];
            
            // Obter contas de resultado
            const revenueAccounts = this.chartOfAccounts.getAccountsByType('RECEITA');
            const expenseAccounts = this.chartOfAccounts.getAccountsByType('DESPESA');
            
            const closingDate = new Date(year, 11, 31); // 31 de dezembro
            
            // Zerar contas de receita
            revenueAccounts.forEach(account => {
                if (account.balance !== 0) {
                    const entries = [
                        new Entry(account.code, Math.abs(account.balance), 0), // Débito na receita
                        new Entry('3.3.01.001', 0, Math.abs(account.balance))  // Crédito em lucros acumulados
                    ];
                    
                    const transaction = this.create(
                        closingDate,
                        `Encerramento - ${account.name}`,
                        entries
                    );
                    closingTransactions.push(transaction);
                }
            });
            
            // Zerar contas de despesa
            expenseAccounts.forEach(account => {
                if (account.balance !== 0) {
                    const entries = [
                        new Entry('3.3.01.001', Math.abs(account.balance), 0), // Débito em lucros acumulados
                        new Entry(account.code, 0, Math.abs(account.balance))  // Crédito na despesa
                    ];
                    
                    const transaction = this.create(
                        closingDate,
                        `Encerramento - ${account.name}`,
                        entries
                    );
                    closingTransactions.push(transaction);
                }
            });
            
            return {
                success: true,
                closingTransactions: closingTransactions,
                year: year
            };
            
        } catch (error) {
            console.error('Erro ao encerrar exercício:', error);
            throw new Error(`Falha ao encerrar exercício: ${error.message}`);
        }
    }
    
    /**
     * Retorna estatísticas das transações
     */
    getStatistics() {
        const stats = {
            totalTransactions: this.transactions.length,
            totalValue: 0,
            averageValue: 0,
            transactionsByMonth: {},
            accountsUsed: new Set()
        };
        
        this.transactions.forEach(transaction => {
            stats.totalValue += transaction.totalDebit;
            
            // Agrupar por mês
            const monthKey = DateUtils.formatDate(transaction.date, 'MM/yyyy');
            stats.transactionsByMonth[monthKey] = (stats.transactionsByMonth[monthKey] || 0) + 1;
            
            // Contas utilizadas
            transaction.entries.forEach(entry => {
                stats.accountsUsed.add(entry.accountCode);
            });
        });
        
        stats.averageValue = stats.totalTransactions > 0 ? stats.totalValue / stats.totalTransactions : 0;
        stats.accountsUsed = stats.accountsUsed.size;
        
        return stats;
    }
}