/**
 * View do Dashboard - Gerencia a interface do painel principal
 */
class DashboardView {
    constructor(app) {
        this.app = app;
        this.chart = null;
        this.init();
    }
    
    /**
     * Inicializa a view do dashboard
     */
    init() {
        this.setupEventListeners();
        this.initializeChart();
    }
    
    /**
     * Configura event listeners específicos do dashboard
     */
    setupEventListeners() {
        // Seletor de período
        const periodSelector = document.getElementById('dashboardPeriod');
        if (periodSelector) {
            periodSelector.addEventListener('change', (e) => {
                this.updatePeriod(e.target.value);
            });
        }
        
        // Cliques nos cards para navegação rápida
        this.setupCardNavigation();
    }
    
    /**
     * Configura navegação através dos cards
     */
    setupCardNavigation() {
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            card.style.cursor = 'pointer';
            card.addEventListener('click', (e) => {
                const cardHeader = e.currentTarget.querySelector('.card-header h3');
                if (cardHeader) {
                    const cardTitle = cardHeader.textContent;
                    this.handleCardClick(cardTitle);
                }
            });
        });
    }
    
    /**
     * Manipula cliques nos cards
     */
    handleCardClick(cardTitle) {
        switch (cardTitle) {
            case 'Situação Patrimonial':
                this.app.showView('reports');
                // Definir relatório como Balanço Patrimonial
                const reportType = document.getElementById('reportType');
                if (reportType) {
                    reportType.value = 'balance-sheet';
                }
                break;
                
            case 'Resultado do Período':
                this.app.showView('reports');
                // Definir relatório como DRE
                const reportTypeDRE = document.getElementById('reportType');
                if (reportTypeDRE) {
                    reportTypeDRE.value = 'income-statement';
                }
                break;
                
            default:
                // Navegar para transações por padrão
                this.app.showView('transactions');
        }
    }
    
    /**
     * Inicializa gráfico de evolução
     */
    initializeChart() {
        const canvas = document.getElementById('evolutionChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Dados de exemplo para o gráfico
        const chartData = this.generateChartData();
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: chartData.labels,
                datasets: [
                    {
                        label: 'Ativo Total',
                        data: chartData.assets,
                        borderColor: '#2563eb',
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Receitas',
                        data: chartData.revenues,
                        borderColor: '#059669',
                        backgroundColor: 'rgba(5, 150, 105, 0.1)',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'Despesas',
                        data: chartData.expenses,
                        borderColor: '#dc2626',
                        backgroundColor: 'rgba(220, 38, 38, 0.1)',
                        tension: 0.4,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Evolução Patrimonial e Financeira'
                    },
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return NumberUtils.formatCurrency(value);
                            }
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    }
    
    /**
     * Gera dados para o gráfico baseado nas transações
     */
    generateChartData() {
        const months = [];
        const assets = [];
        const revenues = [];
        const expenses = [];
        
        // Gerar dados dos últimos 6 meses
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            
            const monthLabel = DateUtils.formatDate(date, 'MM/yyyy');
            months.push(monthLabel);
            
            // Calcular valores para o mês (simulado)
            const monthStart = DateUtils.getFirstDayOfMonth(date);
            const monthEnd = DateUtils.getLastDayOfMonth(date);
            
            const monthTransactions = this.app.transactionController.getByPeriod(monthStart, monthEnd);
            
            // Calcular totais
            let monthAssets = 0;
            let monthRevenues = 0;
            let monthExpenses = 0;
            
            monthTransactions.forEach(transaction => {
                transaction.entries.forEach(entry => {
                    const account = this.app.chartOfAccounts.getAccount(entry.accountCode);
                    if (account) {
                        const amount = entry.debitAmount || entry.creditAmount;
                        
                        switch (account.type) {
                            case 'ATIVO':
                                monthAssets += amount;
                                break;
                            case 'RECEITA':
                                monthRevenues += amount;
                                break;
                            case 'DESPESA':
                                monthExpenses += amount;
                                break;
                        }
                    }
                });
            });
            
            assets.push(monthAssets);
            revenues.push(monthRevenues);
            expenses.push(monthExpenses);
        }
        
        return {
            labels: months,
            assets,
            revenues,
            expenses
        };
    }
    
    /**
     * Atualiza dados do dashboard
     */
    update() {
        this.updateFinancialSummary();
        this.updateChart();
        this.updateQuickStats();
    }
    
    /**
     * Atualiza resumo financeiro
     */
    updateFinancialSummary() {
        try {
            // Calcular totais atuais
            const assets = this.app.chartOfAccounts.getTotalByType('ATIVO');
            const liabilities = this.app.chartOfAccounts.getTotalByType('PASSIVO');
            const equity = this.app.chartOfAccounts.getTotalByType('PL');
            const revenues = this.app.chartOfAccounts.getTotalByType('RECEITA');
            const expenses = this.app.chartOfAccounts.getTotalByType('DESPESA');
            const netResult = revenues - expenses;
            
            // Atualizar elementos do dashboard
            this.updateElement('dashboardAssets', NumberUtils.formatCurrency(assets));
            this.updateElement('dashboardLiabilities', NumberUtils.formatCurrency(liabilities));
            this.updateElement('dashboardEquity', NumberUtils.formatCurrency(equity));
            this.updateElement('dashboardRevenues', NumberUtils.formatCurrency(revenues));
            this.updateElement('dashboardExpenses', NumberUtils.formatCurrency(expenses));
            this.updateElement('dashboardNetResult', NumberUtils.formatCurrency(netResult));
            
            // Aplicar classes de cor ao resultado
            const netResultElement = document.getElementById('dashboardNetResult');
            if (netResultElement) {
                netResultElement.className = netResult >= 0 ? 'positive' : 'negative';
            }
            
            // Verificar se balanço está equilibrado
            const totalLiabilitiesAndEquity = liabilities + equity;
            const isBalanced = Math.abs(assets - totalLiabilitiesAndEquity) < 0.01;
            
            if (!isBalanced) {
                this.showBalanceWarning(assets, totalLiabilitiesAndEquity);
            }
            
        } catch (error) {
            console.error('Erro ao atualizar resumo financeiro:', error);
        }
    }
    
    /**
     * Atualiza elemento do DOM
     */
    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }
    
    /**
     * Atualiza gráfico
     */
    updateChart() {
        if (!this.chart) return;
        
        try {
            const chartData = this.generateChartData();
            
            this.chart.data.labels = chartData.labels;
            this.chart.data.datasets[0].data = chartData.assets;
            this.chart.data.datasets[1].data = chartData.revenues;
            this.chart.data.datasets[2].data = chartData.expenses;
            
            this.chart.update();
            
        } catch (error) {
            console.error('Erro ao atualizar gráfico:', error);
        }
    }
    
    /**
     * Atualiza estatísticas rápidas na sidebar
     */
    updateQuickStats() {
        try {
            const assets = this.app.chartOfAccounts.getTotalByType('ATIVO');
            const revenues = this.app.chartOfAccounts.getTotalByType('RECEITA');
            const expenses = this.app.chartOfAccounts.getTotalByType('DESPESA');
            const netResult = revenues - expenses;
            
            this.updateElement('totalAssets', NumberUtils.formatCurrency(assets));
            this.updateElement('netResult', NumberUtils.formatCurrency(netResult));
            
        } catch (error) {
            console.error('Erro ao atualizar estatísticas rápidas:', error);
        }
    }
    
    /**
     * Atualiza período selecionado
     */
    updatePeriod(period) {
        try {
            let startDate, endDate;
            const now = new Date();
            
            switch (period) {
                case 'current':
                    startDate = DateUtils.getFirstDayOfMonth(now);
                    endDate = DateUtils.getLastDayOfMonth(now);
                    break;
                    
                case 'previous':
                    const previousMonth = DateUtils.addMonths(now, -1);
                    startDate = DateUtils.getFirstDayOfMonth(previousMonth);
                    endDate = DateUtils.getLastDayOfMonth(previousMonth);
                    break;
                    
                case 'year':
                    startDate = DateUtils.getFirstDayOfYear(now);
                    endDate = DateUtils.getLastDayOfYear(now);
                    break;
                    
                default:
                    startDate = DateUtils.getFirstDayOfMonth(now);
                    endDate = DateUtils.getLastDayOfMonth(now);
            }
            
            // Atualizar dados baseado no período
            this.updatePeriodData({ startDate, endDate });
            
        } catch (error) {
            console.error('Erro ao atualizar período:', error);
        }
    }
    
    /**
     * Atualiza dados baseado no período selecionado
     */
    updatePeriodData(period) {
        // Filtrar transações do período
        const periodTransactions = this.app.transactionController.getByPeriod(
            period.startDate, 
            period.endDate
        );
        
        // Calcular totais do período
        let periodRevenues = 0;
        let periodExpenses = 0;
        
        periodTransactions.forEach(transaction => {
            transaction.entries.forEach(entry => {
                const account = this.app.chartOfAccounts.getAccount(entry.accountCode);
                if (account) {
                    const amount = entry.debitAmount || entry.creditAmount;
                    
                    if (account.type === 'RECEITA') {
                        periodRevenues += amount;
                    } else if (account.type === 'DESPESA') {
                        periodExpenses += amount;
                    }
                }
            });
        });
        
        // Atualizar elementos específicos do período
        this.updateElement('dashboardRevenues', NumberUtils.formatCurrency(periodRevenues));
        this.updateElement('dashboardExpenses', NumberUtils.formatCurrency(periodExpenses));
        this.updateElement('dashboardNetResult', NumberUtils.formatCurrency(periodRevenues - periodExpenses));
        
        // Atualizar gráfico
        this.updateChart();
    }
    
    /**
     * Mostra aviso de desequilíbrio no balanço
     */
    showBalanceWarning(assets, liabilitiesAndEquity) {
        const difference = Math.abs(assets - liabilitiesAndEquity);
        
        // Criar elemento de aviso se não existir
        let warningElement = document.getElementById('balanceWarning');
        if (!warningElement) {
            warningElement = document.createElement('div');
            warningElement.id = 'balanceWarning';
            warningElement.className = 'alert alert-warning';
            warningElement.style.cssText = `
                background: #fef3c7;
                border: 1px solid #f59e0b;
                color: #92400e;
                padding: 1rem;
                border-radius: 0.5rem;
                margin: 1rem 0;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            `;
            
            const dashboardContent = document.querySelector('.dashboard-content');
            if (dashboardContent) {
                dashboardContent.insertBefore(warningElement, dashboardContent.firstChild);
            }
        }
        
        warningElement.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <div>
                <strong>Atenção:</strong> Balanço patrimonial não está equilibrado.
                <br>
                Diferença: ${NumberUtils.formatCurrency(difference)}
                <br>
                <small>Ativo: ${NumberUtils.formatCurrency(assets)} | Passivo + PL: ${NumberUtils.formatCurrency(liabilitiesAndEquity)}</small>
            </div>
        `;
    }
    
    /**
     * Gera relatório rápido
     */
    generateQuickReport(type) {
        try {
            const currentPeriod = DateUtils.getCurrentPeriod();
            
            switch (type) {
                case 'balance':
                    this.app.showView('reports');
                    // Simular geração de balanço
                    setTimeout(() => {
                        this.app.generateReport();
                    }, 100);
                    break;
                    
                case 'income':
                    this.app.showView('reports');
                    const reportType = document.getElementById('reportType');
                    if (reportType) {
                        reportType.value = 'income-statement';
                        setTimeout(() => {
                            this.app.generateReport();
                        }, 100);
                    }
                    break;
                    
                default:
                    console.warn('Tipo de relatório não reconhecido:', type);
            }
            
        } catch (error) {
            console.error('Erro ao gerar relatório rápido:', error);
        }
    }
    
    /**
     * Adiciona indicadores de performance
     */
    addPerformanceIndicators() {
        const indicatorsContainer = document.createElement('div');
        indicatorsContainer.className = 'performance-indicators';
        indicatorsContainer.innerHTML = `
            <h4>Indicadores de Performance</h4>
            <div class="indicators-grid">
                <div class="indicator">
                    <span class="indicator-label">Liquidez Corrente</span>
                    <span class="indicator-value" id="currentRatio">-</span>
                </div>
                <div class="indicator">
                    <span class="indicator-label">Margem Líquida</span>
                    <span class="indicator-value" id="netMargin">-</span>
                </div>
                <div class="indicator">
                    <span class="indicator-label">ROA</span>
                    <span class="indicator-value" id="roa">-</span>
                </div>
                <div class="indicator">
                    <span class="indicator-label">Endividamento</span>
                    <span class="indicator-value" id="debtRatio">-</span>
                </div>
            </div>
        `;
        
        const dashboardContent = document.querySelector('.dashboard-content');
        if (dashboardContent) {
            dashboardContent.appendChild(indicatorsContainer);
        }
        
        // Calcular e atualizar indicadores
        this.updatePerformanceIndicators();
    }
    
    /**
     * Atualiza indicadores de performance
     */
    updatePerformanceIndicators() {
        try {
            const assets = this.app.chartOfAccounts.getTotalByType('ATIVO');
            const liabilities = this.app.chartOfAccounts.getTotalByType('PASSIVO');
            const revenues = this.app.chartOfAccounts.getTotalByType('RECEITA');
            const expenses = this.app.chartOfAccounts.getTotalByType('DESPESA');
            const netIncome = revenues - expenses;
            
            // Calcular indicadores (simplificado)
            const currentRatio = liabilities > 0 ? assets / liabilities : 0;
            const netMargin = revenues > 0 ? (netIncome / revenues) * 100 : 0;
            const roa = assets > 0 ? (netIncome / assets) * 100 : 0;
            const debtRatio = assets > 0 ? (liabilities / assets) * 100 : 0;
            
            // Atualizar elementos
            this.updateElement('currentRatio', currentRatio.toFixed(2));
            this.updateElement('netMargin', netMargin.toFixed(1) + '%');
            this.updateElement('roa', roa.toFixed(1) + '%');
            this.updateElement('debtRatio', debtRatio.toFixed(1) + '%');
            
        } catch (error) {
            console.error('Erro ao calcular indicadores:', error);
        }
    }
    
    /**
     * Limpa recursos da view
     */
    destroy() {
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
        
        // Remover event listeners específicos se necessário
    }
}