/**
 * Controlador para geração de relatórios contábeis
 */
class ReportController {
    constructor(chartOfAccounts, transactionController) {
        this.chartOfAccounts = chartOfAccounts;
        this.transactionController = transactionController;
    }
    
    /**
     * Gera Balanço Patrimonial
     */
    generateBalanceSheet(period) {
        try {
            const transactions = this.transactionController.getByPeriod(period.startDate, period.endDate);
            return new BalanceSheet(this.chartOfAccounts, transactions, period);
        } catch (error) {
            throw new Error(`Erro ao gerar Balanço Patrimonial: ${error.message}`);
        }
    }
    
    /**
     * Gera DRE
     */
    generateIncomeStatement(period) {
        try {
            const transactions = this.transactionController.getByPeriod(period.startDate, period.endDate);
            return new IncomeStatement(this.chartOfAccounts, transactions, period);
        } catch (error) {
            throw new Error(`Erro ao gerar DRE: ${error.message}`);
        }
    }
    
    /**
     * Gera DFC
     */
    generateCashFlow(period, method = 'indirect') {
        try {
            const transactions = this.transactionController.getByPeriod(period.startDate, period.endDate);
            return new CashFlowStatement(this.chartOfAccounts, transactions, period, method);
        } catch (error) {
            throw new Error(`Erro ao gerar DFC: ${error.message}`);
        }
    }
    
    /**
     * Gera Balancete
     */
    generateTrialBalance(period) {
        try {
            const transactions = this.transactionController.getByPeriod(period.startDate, period.endDate);
            return new TrialBalance(this.chartOfAccounts, transactions, period);
        } catch (error) {
            throw new Error(`Erro ao gerar Balancete: ${error.message}`);
        }
    }
}