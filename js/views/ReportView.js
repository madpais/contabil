/**
 * View de Relatórios - Gerencia a interface de demonstrações contábeis
 */
class ReportView {
    constructor(app) {
        this.app = app;
        this.currentReport = null;
        this.currentReportType = null;
        this.currentPeriod = null;
        this.init();
    }
    
    /**
     * Inicializa a view de relatórios
     */
    init() {
        this.setupEventListeners();
        this.setupDefaultPeriod();
    }
    
    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Botão gerar relatório
        const generateBtn = document.getElementById('generateReportBtn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.generateReport();
            });
        }
        
        // Botão exportar PDF
        const exportPdfBtn = document.getElementById('exportPdfBtn');
        if (exportPdfBtn) {
            exportPdfBtn.addEventListener('click', () => {
                this.exportToPDF();
            });
        }
        
        // Mudança no tipo de relatório
        const reportTypeSelect = document.getElementById('reportType');
        if (reportTypeSelect) {
            reportTypeSelect.addEventListener('change', (e) => {
                this.onReportTypeChange(e.target.value);
            });
        }
        
        // Mudança no período
        const reportPeriodInput = document.getElementById('reportPeriod');
        if (reportPeriodInput) {
            reportPeriodInput.addEventListener('change', () => {
                this.clearCurrentReport();
            });
        }
    }
    
    /**
     * Define período padrão
     */
    setupDefaultPeriod() {
        const reportPeriodInput = document.getElementById('reportPeriod');
        if (reportPeriodInput && !reportPeriodInput.value) {
            const currentPeriod = DateUtils.getCurrentPeriod();
            reportPeriodInput.value = DateUtils.toInputFormat(currentPeriod.startDate).substring(0, 7);
        }
    }
    
    /**
     * Manipula mudança no tipo de relatório
     */
    onReportTypeChange(reportType) {
        this.clearCurrentReport();
        
        // Mostrar informações específicas do relatório
        this.showReportInfo(reportType);
    }
    
    /**
     * Mostra informações sobre o relatório selecionado
     */
    showReportInfo(reportType) {
        const reportContent = document.getElementById('reportContent');
        if (!reportContent) return;
        
        const reportInfo = this.getReportInfo(reportType);
        
        reportContent.innerHTML = `
            <div class="report-info">
                <div class="report-info-header">
                    <i class="${reportInfo.icon}"></i>
                    <h3>${reportInfo.title}</h3>
                </div>
                <div class="report-info-content">
                    <p>${reportInfo.description}</p>
                    <div class="report-features">
                        <h4>Características:</h4>
                        <ul>
                            ${reportInfo.features.map(feature => `<li>${feature}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="report-actions">
                        <button class="btn-primary" onclick="app.reportView.generateReport()">
                            <i class="fas fa-chart-bar"></i>
                            Gerar ${reportInfo.title}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Retorna informações sobre cada tipo de relatório
     */
    getReportInfo(reportType) {
        const reportInfos = {
            'balance-sheet': {
                title: 'Balanço Patrimonial',
                icon: 'fas fa-balance-scale',
                description: 'Demonstra a situação patrimonial e financeira da empresa em uma data específica.',
                features: [
                    'Apresenta Ativo, Passivo e Patrimônio Líquido',
                    'Classificação em circulante e não circulante',
                    'Verificação automática do equilíbrio contábil',
                    'Análise da estrutura patrimonial'
                ]
            },
            'income-statement': {
                title: 'Demonstração do Resultado (DRE)',
                icon: 'fas fa-chart-line',
                description: 'Apresenta o resultado das operações da empresa durante um período.',
                features: [
                    'Receitas operacionais e não operacionais',
                    'Custos e despesas por categoria',
                    'Cálculo automático do resultado líquido',
                    'Análise de margem e rentabilidade'
                ]
            },
            'cash-flow': {
                title: 'Demonstração dos Fluxos de Caixa (DFC)',
                icon: 'fas fa-money-bill-wave',
                description: 'Mostra as entradas e saídas de caixa por atividade durante o período.',
                features: [
                    'Fluxos operacionais, de investimento e financiamento',
                    'Método direto e indireto disponíveis',
                    'Conciliação com a variação de caixa',
                    'Análise da capacidade de geração de caixa'
                ]
            },
            'equity-changes': {
                title: 'Demonstração das Mutações do PL (DMPL)',
                icon: 'fas fa-exchange-alt',
                description: 'Evidencia as movimentações ocorridas no Patrimônio Líquido.',
                features: [
                    'Movimentação de capital social',
                    'Distribuição de lucros e dividendos',
                    'Constituição de reservas',
                    'Reconciliação dos saldos inicial e final'
                ]
            },
            'trial-balance': {
                title: 'Balancete de Verificação',
                icon: 'fas fa-list-alt',
                description: 'Lista todas as contas com seus saldos devedores e credores.',
                features: [
                    'Todas as contas com movimentação',
                    'Saldos devedores e credores',
                    'Verificação do balanceamento',
                    'Base para elaboração das demonstrações'
                ]
            }
        };
        
        return reportInfos[reportType] || {
            title: 'Relatório',
            icon: 'fas fa-file-alt',
            description: 'Relatório contábil.',
            features: []
        };
    }
    
    /**
     * Gera relatório
     */
    async generateReport() {
        try {
            this.showLoading(true);
            
            const reportType = document.getElementById('reportType').value;
            const reportPeriod = document.getElementById('reportPeriod').value;
            
            if (!reportType) {
                throw new Error('Selecione um tipo de relatório');
            }
            
            if (!reportPeriod) {
                throw new Error('Selecione um período para o relatório');
            }
            
            // Converter período para datas
            const [year, month] = reportPeriod.split('-');
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0);
            
            this.currentPeriod = { startDate, endDate };
            this.currentReportType = reportType;
            
            // Gerar relatório baseado no tipo
            let reportData;
            
            switch (reportType) {
                case 'balance-sheet':
                    reportData = new BalanceSheet(
                        this.app.chartOfAccounts, 
                        this.app.transactionController.transactions, 
                        this.currentPeriod
                    );
                    break;
                    
                case 'income-statement':
                    reportData = new IncomeStatement(
                        this.app.chartOfAccounts, 
                        this.app.transactionController.transactions, 
                        this.currentPeriod
                    );
                    break;
                    
                case 'cash-flow':
                    reportData = new CashFlowStatement(
                        this.app.chartOfAccounts, 
                        this.app.transactionController.transactions, 
                        this.currentPeriod,
                        'indirect'
                    );
                    break;
                    
                case 'equity-changes':
                    reportData = new EquityChangesStatement(
                        this.app.chartOfAccounts, 
                        this.app.transactionController.transactions, 
                        this.currentPeriod
                    );
                    break;
                    
                case 'trial-balance':
                    reportData = new TrialBalance(
                        this.app.chartOfAccounts, 
                        this.app.transactionController.transactions, 
                        this.currentPeriod
                    );
                    break;
                    
                default:
                    throw new Error('Tipo de relatório não suportado');
            }
            
            this.currentReport = reportData;
            
            // Exibir relatório
            this.displayReport(reportData, reportType);
            
            this.showSuccess('Relatório gerado com sucesso!');
            
        } catch (error) {
            console.error('Erro ao gerar relatório:', error);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }
    
    /**
     * Exibe relatório na interface
     */
    displayReport(reportData, reportType) {
        const container = document.getElementById('reportContent');
        if (!container) return;
        
        const reportInfo = this.getReportInfo(reportType);
        const periodText = DateUtils.formatPeriod(this.currentPeriod.startDate, this.currentPeriod.endDate);
        
        container.innerHTML = `
            <div class="report-header">
                <h3 class="report-title">${reportInfo.title}</h3>
                <p class="report-subtitle">${this.app.companyInfo.name || 'Empresa'}</p>
                <p class="report-period">Período: ${periodText}</p>
            </div>
            <div class="report-body">
                ${this.renderReportContent(reportData, reportType)}
            </div>
            <div class="report-footer">
                <div class="report-actions">
                    <button class="btn-secondary" onclick="app.reportView.generateReport()">
                        <i class="fas fa-sync"></i>
                        Atualizar
                    </button>
                    <button class="btn-primary" onclick="app.reportView.exportToPDF()">
                        <i class="fas fa-file-pdf"></i>
                        Exportar PDF
                    </button>
                </div>
            </div>
        `;
    }
    
    /**
     * Renderiza conteúdo específico do relatório
     */
    renderReportContent(reportData, reportType) {
        switch (reportType) {
            case 'balance-sheet':
                return this.renderBalanceSheet(reportData.data);
            case 'income-statement':
                return this.renderIncomeStatement(reportData.data);
            case 'cash-flow':
                return this.renderCashFlow(reportData.data);
            case 'equity-changes':
                return this.renderEquityChanges(reportData.data);
            case 'trial-balance':
                return this.renderTrialBalance(reportData.data);
            default:
                return '<p>Tipo de relatório não suportado</p>';
        }
    }
    
    /**
     * Renderiza Balanço Patrimonial
     */
    renderBalanceSheet(data) {
        return `
            <div class="balance-sheet">
                <div class="balance-section">
                    <div class="balance-section-title">ATIVO</div>
                    
                    <div class="balance-group">
                        <div class="balance-group-title">ATIVO CIRCULANTE</div>
                        ${this.renderAccountGroup(data.assets.current)}
                        <div class="balance-subtotal">
                            <span>Total do Ativo Circulante</span>
                            <span>${NumberUtils.formatCurrency(data.assets.current.total)}</span>
                        </div>
                    </div>
                    
                    <div class="balance-group">
                        <div class="balance-group-title">ATIVO NÃO CIRCULANTE</div>
                        ${this.renderAccountGroup(data.assets.nonCurrent)}
                        <div class="balance-subtotal">
                            <span>Total do Ativo Não Circulante</span>
                            <span>${NumberUtils.formatCurrency(data.assets.nonCurrent.total)}</span>
                        </div>
                    </div>
                    
                    <div class="balance-total">
                        <span>TOTAL DO ATIVO</span>
                        <span>${NumberUtils.formatCurrency(data.totalAssets)}</span>
                    </div>
                </div>
                
                <div class="balance-section">
                    <div class="balance-section-title">PASSIVO E PATRIMÔNIO LÍQUIDO</div>
                    
                    <div class="balance-group">
                        <div class="balance-group-title">PASSIVO CIRCULANTE</div>
                        ${this.renderAccountGroup(data.liabilities.current)}
                        <div class="balance-subtotal">
                            <span>Total do Passivo Circulante</span>
                            <span>${NumberUtils.formatCurrency(data.liabilities.current.total)}</span>
                        </div>
                    </div>
                    
                    <div class="balance-group">
                        <div class="balance-group-title">PASSIVO NÃO CIRCULANTE</div>
                        ${this.renderAccountGroup(data.liabilities.nonCurrent)}
                        <div class="balance-subtotal">
                            <span>Total do Passivo Não Circulante</span>
                            <span>${NumberUtils.formatCurrency(data.liabilities.nonCurrent.total)}</span>
                        </div>
                    </div>
                    
                    <div class="balance-group">
                        <div class="balance-group-title">PATRIMÔNIO LÍQUIDO</div>
                        ${this.renderAccountGroup(data.equity)}
                        <div class="balance-subtotal">
                            <span>Total do Patrimônio Líquido</span>
                            <span>${NumberUtils.formatCurrency(data.equity.total)}</span>
                        </div>
                    </div>
                    
                    <div class="balance-total">
                        <span>TOTAL DO PASSIVO + PL</span>
                        <span>${NumberUtils.formatCurrency(data.totalLiabilitiesAndEquity)}</span>
                    </div>
                </div>
            </div>
            
            ${!data.isBalanced ? `
                <div class="alert alert-danger">
                    <i class="fas fa-exclamation-triangle"></i>
                    <strong>Atenção:</strong> Balanço não está equilibrado!
                    Diferença: ${NumberUtils.formatCurrency(Math.abs(data.totalAssets - data.totalLiabilitiesAndEquity))}
                </div>
            ` : ''}
        `;
    }
    
    /**
     * Renderiza DRE
     */
    renderIncomeStatement(data) {
        return `
            <div class="income-statement">
                <div class="income-section">
                    <div class="income-section-title">RECEITAS</div>
                    ${this.renderIncomeGroup(data.revenues)}
                    <div class="income-subtotal">
                        <span>Total das Receitas</span>
                        <span>${NumberUtils.formatCurrency(data.revenues.total)}</span>
                    </div>
                </div>
                
                <div class="income-section">
                    <div class="income-section-title">DESPESAS</div>
                    ${this.renderIncomeGroup(data.expenses)}
                    <div class="income-subtotal">
                        <span>Total das Despesas</span>
                        <span>${NumberUtils.formatCurrency(data.expenses.total)}</span>
                    </div>
                </div>
                
                <div class="income-total ${data.isProfit ? 'positive' : 'negative'}">
                    <span>${data.isProfit ? 'LUCRO LÍQUIDO' : 'PREJUÍZO LÍQUIDO'}</span>
                    <span>${NumberUtils.formatCurrency(Math.abs(data.netIncome))}</span>
                </div>
            </div>
        `;
    }
    
    /**
     * Renderiza DFC
     */
    renderCashFlow(data) {
        return `
            <div class="cash-flow">
                <div class="cash-flow-method">
                    <strong>Método:</strong> ${data.method === 'direct' ? 'Direto' : 'Indireto'}
                </div>
                
                ${data.method === 'indirect' && data.netIncome !== undefined ? `
                    <div class="cash-flow-section">
                        <div class="cash-flow-section-title">RESULTADO LÍQUIDO</div>
                        <div class="cash-flow-item">
                            <span>Lucro/Prejuízo Líquido do Período</span>
                            <span class="cash-flow-item-value ${data.netIncome >= 0 ? 'positive' : 'negative'}">
                                ${NumberUtils.formatCurrency(data.netIncome)}
                            </span>
                        </div>
                    </div>
                ` : ''}
                
                <div class="cash-flow-section">
                    <div class="cash-flow-section-title">ATIVIDADES OPERACIONAIS</div>
                    ${this.renderCashFlowSection(data.operating)}
                    <div class="cash-flow-subtotal">
                        <span>Caixa Líquido das Atividades Operacionais</span>
                        <span class="${data.operating.total >= 0 ? 'positive' : 'negative'}">
                            ${NumberUtils.formatCurrency(data.operating.total)}
                        </span>
                    </div>
                </div>
                
                <div class="cash-flow-section">
                    <div class="cash-flow-section-title">ATIVIDADES DE INVESTIMENTO</div>
                    ${this.renderCashFlowSection(data.investing)}
                    <div class="cash-flow-subtotal">
                        <span>Caixa Líquido das Atividades de Investimento</span>
                        <span class="${data.investing.total >= 0 ? 'positive' : 'negative'}">
                            ${NumberUtils.formatCurrency(data.investing.total)}
                        </span>
                    </div>
                </div>
                
                <div class="cash-flow-section">
                    <div class="cash-flow-section-title">ATIVIDADES DE FINANCIAMENTO</div>
                    ${this.renderCashFlowSection(data.financing)}
                    <div class="cash-flow-subtotal">
                        <span>Caixa Líquido das Atividades de Financiamento</span>
                        <span class="${data.financing.total >= 0 ? 'positive' : 'negative'}">
                            ${NumberUtils.formatCurrency(data.financing.total)}
                        </span>
                    </div>
                </div>
                
                <div class="cash-flow-total">
                    <span>VARIAÇÃO LÍQUIDA DE CAIXA</span>
                    <span class="${data.netCashFlow >= 0 ? 'positive' : 'negative'}">
                        ${NumberUtils.formatCurrency(data.netCashFlow)}
                    </span>
                </div>
            </div>
        `;
    }
    
    /**
     * Renderiza Balancete
     */
    renderTrialBalance(data) {
        return `
            <div class="trial-balance">
                <table class="trial-balance-table">
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Conta</th>
                            <th>Saldo Devedor</th>
                            <th>Saldo Credor</th>
                            <th>Saldo Final</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.accounts.map(account => `
                            <tr>
                                <td>${account.code}</td>
                                <td>${account.name}</td>
                                <td class="text-right">
                                    ${account.debitBalance > 0 ? NumberUtils.formatCurrency(account.debitBalance) : '-'}
                                </td>
                                <td class="text-right">
                                    ${account.creditBalance > 0 ? NumberUtils.formatCurrency(account.creditBalance) : '-'}
                                </td>
                                <td class="text-right">
                                    ${NumberUtils.formatCurrency(account.balance)}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                    <tfoot>
                        <tr>
                            <th colspan="2">TOTAIS</th>
                            <th class="text-right">${NumberUtils.formatCurrency(data.totalDebits)}</th>
                            <th class="text-right">${NumberUtils.formatCurrency(data.totalCredits)}</th>
                            <th class="text-right">-</th>
                        </tr>
                    </tfoot>
                </table>
                
                ${!data.isBalanced ? `
                    <div class="alert alert-danger">
                        <i class="fas fa-exclamation-triangle"></i>
                        <strong>Atenção:</strong> Balancete não está equilibrado!
                        Diferença: ${NumberUtils.formatCurrency(Math.abs(data.totalDebits - data.totalCredits))}
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    /**
     * Renderiza DMPL
     */
    renderEquityChanges(data) {
        return `
            <div class="equity-changes">
                <table class="equity-table">
                    <thead>
                        <tr>
                            <th>Conta</th>
                            <th>Saldo Inicial</th>
                            <th>Movimentação</th>
                            <th>Saldo Final</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.movements.map(movement => `
                            <tr>
                                <td>${movement.name}</td>
                                <td class="text-right">${NumberUtils.formatCurrency(movement.initialBalance)}</td>
                                <td class="text-right ${movement.movement >= 0 ? 'positive' : 'negative'}">
                                    ${NumberUtils.formatCurrency(movement.movement)}
                                </td>
                                <td class="text-right">${NumberUtils.formatCurrency(movement.finalBalance)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                    <tfoot>
                        <tr>
                            <th>TOTAIS</th>
                            <th class="text-right">${NumberUtils.formatCurrency(data.totals.initialBalance)}</th>
                            <th class="text-right ${data.totals.movement >= 0 ? 'positive' : 'negative'}">
                                ${NumberUtils.formatCurrency(data.totals.movement)}
                            </th>
                            <th class="text-right">${NumberUtils.formatCurrency(data.totals.finalBalance)}</th>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;
    }
    
    /**
     * Renderiza grupo de contas
     */
    renderAccountGroup(group) {
        if (!group.accounts || group.accounts.length === 0) {
            return '<div class="no-accounts">Nenhuma conta com saldo</div>';
        }
        
        return group.accounts.map(account => `
            <div class="balance-account">
                <span class="balance-account-name">${account.name}</span>
                <span class="balance-account-value">${NumberUtils.formatCurrency(account.balance)}</span>
            </div>
        `).join('');
    }
    
    /**
     * Renderiza grupo de receitas/despesas
     */
    renderIncomeGroup(group) {
        let html = '';
        
        Object.keys(group).forEach(key => {
            if (key !== 'total' && group[key].accounts) {
                html += `
                    <div class="income-subgroup">
                        <div class="income-subgroup-title">${group[key].name || key}</div>
                        ${group[key].accounts.map(account => `
                            <div class="income-item">
                                <span class="income-item-name">${account.name}</span>
                                <span class="income-item-value">${NumberUtils.formatCurrency(account.balance)}</span>
                            </div>
                        `).join('')}
                        <div class="income-subtotal">
                            <span>Subtotal ${group[key].name || key}</span>
                            <span>${NumberUtils.formatCurrency(group[key].total)}</span>
                        </div>
                    </div>
                `;
            }
        });
        
        return html;
    }
    
    /**
     * Renderiza seção da DFC
     */
    renderCashFlowSection(section) {
        // Implementação simplificada
        return `
            <div class="cash-flow-item">
                <span>Fluxo de Caixa da Atividade</span>
                <span class="cash-flow-item-value ${section.total >= 0 ? 'positive' : 'negative'}">
                    ${NumberUtils.formatCurrency(section.total)}
                </span>
            </div>
        `;
    }
    
    /**
     * Exporta relatório para PDF
     */
    exportToPDF() {
        try {
            if (!this.currentReport) {
                throw new Error('Gere um relatório primeiro');
            }
            
            PDFGenerator.generateReport(
                this.currentReport.data,
                this.currentReportType,
                this.app.companyInfo
            );
            
            this.showSuccess('PDF exportado com sucesso!');
            
        } catch (error) {
            console.error('Erro ao exportar PDF:', error);
            this.showError(error.message);
        }
    }
    
    /**
     * Limpa relatório atual
     */
    clearCurrentReport() {
        this.currentReport = null;
        const reportContent = document.getElementById('reportContent');
        if (reportContent) {
            reportContent.innerHTML = '';
        }
    }
    
    /**
     * Utilitários
     */
    showLoading(show) {
        this.app.showLoading(show);
    }
    
    showError(message) {
        this.app.showError(message);
    }
    
    showSuccess(message) {
        this.app.showSuccess(message);
    }
    
    /**
     * Atualiza a view
     */
    update() {
        if (this.currentReport && this.currentReportType) {
            this.generateReport();
        }
    }
    
    /**
     * Limpa recursos da view
     */
    destroy() {
        this.currentReport = null;
        this.currentReportType = null;
        this.currentPeriod = null;
    }
}