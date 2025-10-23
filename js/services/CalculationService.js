/**
 * Classe CalculationService - Serviço para cálculos contábeis
 * Implementa cálculos de depreciação, ajustes e totalizações
 */
class CalculationService {
    
    /**
     * Calcula depreciação de um ativo
     */
    static calculateDepreciation(asset, method = 'linear') {
        const result = {
            monthlyDepreciation: 0,
            accumulatedDepreciation: 0,
            bookValue: 0,
            remainingLife: 0,
            errors: []
        };
        
        try {
            // Validar dados do ativo
            if (!asset || typeof asset !== 'object') {
                result.errors.push('Dados do ativo inválidos');
                return result;
            }
            
            const cost = parseFloat(asset.cost) || 0;
            const residualValue = parseFloat(asset.residualValue) || 0;
            const usefulLife = parseInt(asset.usefulLifeMonths) || 0;
            const acquisitionDate = new Date(asset.acquisitionDate);
            const currentDate = new Date();
            
            // Validações
            if (cost <= 0) {
                result.errors.push('Custo do ativo deve ser maior que zero');
                return result;
            }
            
            if (residualValue < 0 || residualValue >= cost) {
                result.errors.push('Valor residual inválido');
                return result;
            }
            
            if (usefulLife <= 0) {
                result.errors.push('Vida útil deve ser maior que zero');
                return result;
            }
            
            if (isNaN(acquisitionDate.getTime())) {
                result.errors.push('Data de aquisição inválida');
                return result;
            }
            
            // Calcular depreciação baseada no método
            const depreciableAmount = cost - residualValue;
            
            switch (method.toLowerCase()) {
                case 'linear':
                    result.monthlyDepreciation = depreciableAmount / usefulLife;
                    break;
                    
                case 'accelerated':
                    // Método da soma dos dígitos dos anos
                    const yearsLife = Math.ceil(usefulLife / 12);
                    const sumOfYears = (yearsLife * (yearsLife + 1)) / 2;
                    const currentYear = Math.floor((currentDate - acquisitionDate) / (1000 * 60 * 60 * 24 * 365)) + 1;
                    const yearFactor = Math.max(0, yearsLife - currentYear + 1);
                    const annualDepreciation = (depreciableAmount * yearFactor) / sumOfYears;
                    result.monthlyDepreciation = annualDepreciation / 12;
                    break;
                    
                case 'units':
                    // Método das unidades produzidas (requer dados adicionais)
                    if (!asset.totalUnits || !asset.currentUnits) {
                        result.errors.push('Método por unidades requer dados de produção');
                        return result;
                    }
                    const unitDepreciation = depreciableAmount / asset.totalUnits;
                    result.monthlyDepreciation = unitDepreciation * (asset.currentUnits || 0);
                    break;
                    
                default:
                    result.errors.push('Método de depreciação inválido');
                    return result;
            }
            
            // Calcular depreciação acumulada
            const monthsElapsed = Math.floor((currentDate - acquisitionDate) / (1000 * 60 * 60 * 24 * 30.44));
            const monthsToDepreciate = Math.min(monthsElapsed, usefulLife);
            
            if (method.toLowerCase() === 'linear') {
                result.accumulatedDepreciation = result.monthlyDepreciation * monthsToDepreciate;
            } else {
                // Para outros métodos, calcular ano a ano
                result.accumulatedDepreciation = this.calculateAccumulatedDepreciation(
                    asset, method, monthsToDepreciate
                );
            }
            
            // Calcular valor contábil
            result.bookValue = Math.max(0, cost - result.accumulatedDepreciation);
            
            // Calcular vida útil restante
            result.remainingLife = Math.max(0, usefulLife - monthsElapsed);
            
            // Arredondar valores
            result.monthlyDepreciation = Math.round(result.monthlyDepreciation * 100) / 100;
            result.accumulatedDepreciation = Math.round(result.accumulatedDepreciation * 100) / 100;
            result.bookValue = Math.round(result.bookValue * 100) / 100;
            
        } catch (error) {
            result.errors.push(`Erro no cálculo de depreciação: ${error.message}`);
        }
        
        return result;
    }
    
    /**
     * Calcula depreciação acumulada para métodos não lineares
     */
    static calculateAccumulatedDepreciation(asset, method, monthsElapsed) {
        let accumulated = 0;
        const cost = parseFloat(asset.cost);
        const residualValue = parseFloat(asset.residualValue) || 0;
        const depreciableAmount = cost - residualValue;
        const usefulLifeYears = Math.ceil(asset.usefulLifeMonths / 12);
        
        if (method.toLowerCase() === 'accelerated') {
            const sumOfYears = (usefulLifeYears * (usefulLifeYears + 1)) / 2;
            const yearsElapsed = Math.floor(monthsElapsed / 12);
            
            for (let year = 1; year <= yearsElapsed; year++) {
                const yearFactor = usefulLifeYears - year + 1;
                const annualDepreciation = (depreciableAmount * yearFactor) / sumOfYears;
                accumulated += annualDepreciation;
            }
            
            // Adicionar depreciação proporcional do ano atual
            const remainingMonths = monthsElapsed % 12;
            if (remainingMonths > 0 && yearsElapsed < usefulLifeYears) {
                const currentYearFactor = usefulLifeYears - yearsElapsed;
                const currentYearDepreciation = (depreciableAmount * currentYearFactor) / sumOfYears;
                accumulated += (currentYearDepreciation * remainingMonths) / 12;
            }
        }
        
        return accumulated;
    }
    
    /**
     * Calcula ajustes de competência
     */
    static calculateAccrualAdjustments(transactions, period) {
        const adjustments = {
            deferredRevenues: [],
            deferredExpenses: [],
            accruedRevenues: [],
            accruedExpenses: [],
            total: 0
        };
        
        try {
            const startDate = new Date(period.startDate);
            const endDate = new Date(period.endDate);
            const periodDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
            
            transactions.forEach(transaction => {
                const transactionDate = new Date(transaction.date);
                
                transaction.entries.forEach(entry => {
                    // Identificar contas que precisam de ajuste
                    const accountCode = entry.accountCode;
                    
                    // Receitas diferidas (recebidas antecipadamente)
                    if (this.isDeferredRevenueAccount(accountCode)) {
                        const adjustment = this.calculateDeferredAdjustment(
                            entry, transactionDate, endDate, 'revenue'
                        );
                        if (adjustment.amount > 0) {
                            adjustments.deferredRevenues.push(adjustment);
                        }
                    }
                    
                    // Despesas diferidas (pagas antecipadamente)
                    if (this.isDeferredExpenseAccount(accountCode)) {
                        const adjustment = this.calculateDeferredAdjustment(
                            entry, transactionDate, endDate, 'expense'
                        );
                        if (adjustment.amount > 0) {
                            adjustments.deferredExpenses.push(adjustment);
                        }
                    }
                    
                    // Receitas a receber (competência não recebida)
                    if (this.isAccruedRevenueAccount(accountCode)) {
                        const adjustment = this.calculateAccruedAdjustment(
                            entry, transactionDate, endDate, 'revenue'
                        );
                        if (adjustment.amount > 0) {
                            adjustments.accruedRevenues.push(adjustment);
                        }
                    }
                    
                    // Despesas a pagar (competência não paga)
                    if (this.isAccruedExpenseAccount(accountCode)) {
                        const adjustment = this.calculateAccruedAdjustment(
                            entry, transactionDate, endDate, 'expense'
                        );
                        if (adjustment.amount > 0) {
                            adjustments.accruedExpenses.push(adjustment);
                        }
                    }
                });
            });
            
            // Calcular total de ajustes
            adjustments.total = [
                ...adjustments.deferredRevenues,
                ...adjustments.deferredExpenses,
                ...adjustments.accruedRevenues,
                ...adjustments.accruedExpenses
            ].reduce((sum, adj) => sum + adj.amount, 0);
            
        } catch (error) {
            console.error('Erro no cálculo de ajustes de competência:', error);
        }
        
        return adjustments;
    }
    
    /**
     * Verifica se é conta de receita diferida
     */
    static isDeferredRevenueAccount(accountCode) {
        // Contas de passivo que representam receitas recebidas antecipadamente
        const deferredRevenuePatterns = ['2.1.05', '2.2.05']; // Receitas diferidas
        return deferredRevenuePatterns.some(pattern => accountCode.startsWith(pattern));
    }
    
    /**
     * Verifica se é conta de despesa diferida
     */
    static isDeferredExpenseAccount(accountCode) {
        // Contas de ativo que representam despesas pagas antecipadamente
        const deferredExpensePatterns = ['1.1.04', '1.2.05']; // Despesas antecipadas
        return deferredExpensePatterns.some(pattern => accountCode.startsWith(pattern));
    }
    
    /**
     * Verifica se é conta de receita a receber
     */
    static isAccruedRevenueAccount(accountCode) {
        // Contas de ativo que representam receitas a receber
        const accruedRevenuePatterns = ['1.1.02.005']; // Receitas a receber
        return accruedRevenuePatterns.some(pattern => accountCode.startsWith(pattern));
    }
    
    /**
     * Verifica se é conta de despesa a pagar
     */
    static isAccruedExpenseAccount(accountCode) {
        // Contas de passivo que representam despesas a pagar
        const accruedExpensePatterns = ['2.1.06']; // Despesas a pagar
        return accruedExpensePatterns.some(pattern => accountCode.startsWith(pattern));
    }
    
    /**
     * Calcula ajuste diferido
     */
    static calculateDeferredAdjustment(entry, transactionDate, periodEndDate, type) {
        // Simplificado - assumir que o diferimento é proporcional ao tempo
        const totalAmount = entry.debitAmount || entry.creditAmount;
        const daysSinceTransaction = Math.ceil((periodEndDate - transactionDate) / (1000 * 60 * 60 * 24));
        const assumedPeriodDays = 365; // Assumir período de 1 ano para diferimento
        
        const proportionalAmount = (totalAmount * daysSinceTransaction) / assumedPeriodDays;
        
        return {
            accountCode: entry.accountCode,
            originalAmount: totalAmount,
            amount: Math.min(proportionalAmount, totalAmount),
            type: type,
            description: `Ajuste de ${type === 'revenue' ? 'receita' : 'despesa'} diferida`
        };
    }
    
    /**
     * Calcula ajuste de competência
     */
    static calculateAccruedAdjustment(entry, transactionDate, periodEndDate, type) {
        // Simplificado - calcular proporção baseada no período
        const totalAmount = entry.debitAmount || entry.creditAmount;
        const daysInPeriod = Math.ceil((periodEndDate - transactionDate) / (1000 * 60 * 60 * 24));
        
        // Assumir que é um ajuste mensal
        const monthlyAmount = totalAmount / 12;
        const monthsInPeriod = Math.ceil(daysInPeriod / 30.44);
        
        return {
            accountCode: entry.accountCode,
            originalAmount: totalAmount,
            amount: monthlyAmount * monthsInPeriod,
            type: type,
            description: `Ajuste de ${type === 'revenue' ? 'receita' : 'despesa'} por competência`
        };
    }
    
    /**
     * Calcula indicadores financeiros
     */
    static calculateFinancialRatios(balanceSheet, incomeStatement) {
        const ratios = {
            liquidity: {},
            profitability: {},
            leverage: {},
            activity: {}
        };
        
        try {
            const assets = balanceSheet.data.assets;
            const liabilities = balanceSheet.data.liabilities;
            const equity = balanceSheet.data.equity;
            const revenues = incomeStatement.data.revenues;
            const expenses = incomeStatement.data.expenses;
            
            // Índices de Liquidez
            ratios.liquidity.current = this.safeDivision(assets.current.total, liabilities.current.total);
            ratios.liquidity.quick = this.safeDivision(
                assets.current.total - this.getInventoryValue(assets.current),
                liabilities.current.total
            );
            ratios.liquidity.cash = this.safeDivision(
                this.getCashValue(assets.current),
                liabilities.current.total
            );
            
            // Índices de Rentabilidade
            ratios.profitability.grossMargin = this.safeDivision(
                revenues.total - expenses.costs.total,
                revenues.total
            ) * 100;
            
            ratios.profitability.netMargin = this.safeDivision(
                incomeStatement.data.netIncome,
                revenues.total
            ) * 100;
            
            ratios.profitability.roa = this.safeDivision(
                incomeStatement.data.netIncome,
                assets.total
            ) * 100;
            
            ratios.profitability.roe = this.safeDivision(
                incomeStatement.data.netIncome,
                equity.total
            ) * 100;
            
            // Índices de Endividamento
            ratios.leverage.debtToAssets = this.safeDivision(
                liabilities.total,
                assets.total
            ) * 100;
            
            ratios.leverage.debtToEquity = this.safeDivision(
                liabilities.total,
                equity.total
            ) * 100;
            
            ratios.leverage.equityMultiplier = this.safeDivision(
                assets.total,
                equity.total
            );
            
            // Arredondar valores
            this.roundRatios(ratios);
            
        } catch (error) {
            console.error('Erro no cálculo de indicadores:', error);
        }
        
        return ratios;
    }
    
    /**
     * Divisão segura (evita divisão por zero)
     */
    static safeDivision(numerator, denominator) {
        return denominator !== 0 ? numerator / denominator : 0;
    }
    
    /**
     * Obtém valor de estoques
     */
    static getInventoryValue(currentAssets) {
        return currentAssets.accounts
            .filter(account => account.code.startsWith('1.1.03'))
            .reduce((sum, account) => sum + account.balance, 0);
    }
    
    /**
     * Obtém valor de disponibilidades
     */
    static getCashValue(currentAssets) {
        return currentAssets.accounts
            .filter(account => account.code.startsWith('1.1.01'))
            .reduce((sum, account) => sum + account.balance, 0);
    }
    
    /**
     * Arredonda valores dos índices
     */
    static roundRatios(ratios) {
        Object.keys(ratios).forEach(category => {
            Object.keys(ratios[category]).forEach(ratio => {
                ratios[category][ratio] = Math.round(ratios[category][ratio] * 100) / 100;
            });
        });
    }
    
    /**
     * Calcula totalizações para relatórios
     */
    static calculateReportTotals(accounts, groupings) {
        const totals = {};
        
        try {
            groupings.forEach(group => {
                totals[group.name] = {
                    accounts: [],
                    total: 0
                };
                
                accounts.forEach(account => {
                    if (this.accountMatchesGroup(account, group)) {
                        totals[group.name].accounts.push(account);
                        totals[group.name].total += account.balance || 0;
                    }
                });
                
                // Arredondar total
                totals[group.name].total = Math.round(totals[group.name].total * 100) / 100;
            });
            
        } catch (error) {
            console.error('Erro no cálculo de totalizações:', error);
        }
        
        return totals;
    }
    
    /**
     * Verifica se conta pertence ao grupo
     */
    static accountMatchesGroup(account, group) {
        if (group.codes) {
            return group.codes.some(code => account.code.startsWith(code));
        }
        
        if (group.type) {
            return account.type === group.type;
        }
        
        if (group.pattern) {
            return new RegExp(group.pattern).test(account.code);
        }
        
        return false;
    }
    
    /**
     * Calcula variação percentual entre períodos
     */
    static calculatePercentageChange(currentValue, previousValue) {
        if (previousValue === 0) {
            return currentValue > 0 ? 100 : 0;
        }
        
        return ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
    }
    
    /**
     * Calcula análise horizontal
     */
    static calculateHorizontalAnalysis(currentPeriod, previousPeriod) {
        const analysis = {
            assets: {},
            liabilities: {},
            equity: {},
            revenues: {},
            expenses: {}
        };
        
        try {
            // Comparar ativos
            if (currentPeriod.assets && previousPeriod.assets) {
                analysis.assets.current = this.calculatePercentageChange(
                    currentPeriod.assets.current.total,
                    previousPeriod.assets.current.total
                );
                
                analysis.assets.nonCurrent = this.calculatePercentageChange(
                    currentPeriod.assets.nonCurrent.total,
                    previousPeriod.assets.nonCurrent.total
                );
                
                analysis.assets.total = this.calculatePercentageChange(
                    currentPeriod.assets.total,
                    previousPeriod.assets.total
                );
            }
            
            // Comparar passivos
            if (currentPeriod.liabilities && previousPeriod.liabilities) {
                analysis.liabilities.current = this.calculatePercentageChange(
                    currentPeriod.liabilities.current.total,
                    previousPeriod.liabilities.current.total
                );
                
                analysis.liabilities.nonCurrent = this.calculatePercentageChange(
                    currentPeriod.liabilities.nonCurrent.total,
                    previousPeriod.liabilities.nonCurrent.total
                );
                
                analysis.liabilities.total = this.calculatePercentageChange(
                    currentPeriod.liabilities.total,
                    previousPeriod.liabilities.total
                );
            }
            
            // Arredondar valores
            this.roundAnalysis(analysis);
            
        } catch (error) {
            console.error('Erro na análise horizontal:', error);
        }
        
        return analysis;
    }
    
    /**
     * Arredonda valores da análise
     */
    static roundAnalysis(analysis) {
        Object.keys(analysis).forEach(category => {
            Object.keys(analysis[category]).forEach(item => {
                if (typeof analysis[category][item] === 'number') {
                    analysis[category][item] = Math.round(analysis[category][item] * 100) / 100;
                }
            });
        });
    }
}