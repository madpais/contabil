/**
 * Aplicação Principal do Sistema Contábil
 * Inicializa e coordena todos os componentes
 */
class ContabilApp {
    constructor() {
        this.chartOfAccounts = null;
        this.transactionController = null;
        this.currentView = 'dashboard';
        this.companyInfo = {};
        
        // Views
        this.dashboardView = null;
        this.transactionView = null;
        this.reportView = null;
        
        this.init();
    }
    
    /**
     * Inicializa a aplicação
     */
    async init() {
        try {
            // Mostrar loading
            this.showLoading(true);
            
            // Inicializar componentes
            await this.initializeComponents();
            
            // Configurar eventos
            this.setupEventListeners();
            
            // Carregar dados iniciais
            await this.loadInitialData();
            
            // Mostrar dashboard
            this.showView('dashboard');
            
            // Esconder loading
            this.showLoading(false);
            
            console.log('Sistema Contábil inicializado com sucesso');
            
        } catch (error) {
            console.error('Erro ao inicializar aplicação:', error);
            this.showError('Erro ao inicializar o sistema: ' + error.message);
        }
    }
    
    /**
     * Inicializa componentes principais
     */
    async initializeComponents() {
        // Inicializar plano de contas
        this.chartOfAccounts = new ChartOfAccounts();
        
        // Carregar plano de contas salvo (se existir)
        const savedAccounts = StorageService.load(StorageService.STORAGE_KEYS.ACCOUNTS);
        if (savedAccounts) {
            this.chartOfAccounts = ChartOfAccounts.fromJSON(savedAccounts);
        }
        
        // Inicializar controlador de transações
        this.transactionController = new TransactionController();
        this.transactionController.initialize(this.chartOfAccounts);
        
        // Carregar informações da empresa
        this.companyInfo = StorageService.load(StorageService.STORAGE_KEYS.COMPANY) || {
            name: 'Empresa Exemplo Ltda',
            cnpj: '00.000.000/0001-00'
        };
        
        // Inicializar views
        this.dashboardView = new DashboardView(this);
        this.transactionView = new TransactionView(this);
        this.reportView = new ReportView(this);
    }
    
    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Navegação
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.showView(view);
            });
        });
        
        // Menu toggle (mobile)
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                const sidebar = document.getElementById('sidebar');
                sidebar.classList.toggle('open');
            });
        }
        
        // Botão de backup
        const backupBtn = document.querySelector('.btn-backup');
        if (backupBtn) {
            backupBtn.addEventListener('click', () => {
                this.exportBackup();
            });
        }
        
        // Modal de transação
        this.setupTransactionModal();
        
        // Formulário da empresa
        this.setupCompanyForm();
        
        // Controles de relatórios
        this.setupReportControls();
    }
    
    /**
     * Configura modal de transação
     */
    setupTransactionModal() {
        const modal = document.getElementById('transactionModal');
        const newTransactionBtn = document.getElementById('newTransactionBtn');
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = document.getElementById('cancelTransactionBtn');
        const form = document.getElementById('transactionForm');
        const addEntryBtn = document.getElementById('addEntryBtn');
        
        // Abrir modal
        if (newTransactionBtn) {
            newTransactionBtn.addEventListener('click', () => {
                this.openTransactionModal();
            });
        }
        
        // Fechar modal
        [closeBtn, cancelBtn].forEach(btn => {
            if (btn) {
                btn.addEventListener('click', () => {
                    this.closeTransactionModal();
                });
            }
        });
        
        // Fechar ao clicar fora
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeTransactionModal();
            }
        });
        
        // Adicionar lançamento
        if (addEntryBtn) {
            addEntryBtn.addEventListener('click', () => {
                this.addEntryRow();
            });
        }
        
        // Submeter formulário
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveTransaction();
            });
        }
    }
    
    /**
     * Configura formulário da empresa
     */
    setupCompanyForm() {
        const form = document.getElementById('companyForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveCompanyInfo();
            });
        }
        
        // Botões de backup/restore
        const backupBtn = document.getElementById('backupBtn');
        const restoreBtn = document.getElementById('restoreBtn');
        const restoreFile = document.getElementById('restoreFile');
        
        if (backupBtn) {
            backupBtn.addEventListener('click', () => {
                this.exportBackup();
            });
        }
        
        if (restoreBtn) {
            restoreBtn.addEventListener('click', () => {
                restoreFile.click();
            });
        }
        
        if (restoreFile) {
            restoreFile.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.importBackup(file);
                }
            });
        }
    }
    
    /**
     * Configura controles de relatórios
     */
    setupReportControls() {
        const generateBtn = document.getElementById('generateReportBtn');
        const exportPdfBtn = document.getElementById('exportPdfBtn');
        
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.generateReport();
            });
        }
        
        if (exportPdfBtn) {
            exportPdfBtn.addEventListener('click', () => {
                this.exportReportToPDF();
            });
        }
    }
    
    /**
     * Carrega dados iniciais
     */
    async loadInitialData() {
        // Atualizar informações da empresa na sidebar
        this.updateCompanyDisplay();
        
        // Atualizar estatísticas do dashboard
        this.updateDashboard();
        
        // Carregar transações na tabela
        this.loadTransactionsTable();
        
        // Carregar plano de contas
        this.loadAccountsTree();
        
        // Definir período padrão para relatórios
        const currentPeriod = DateUtils.getCurrentPeriod();
        const reportPeriodInput = document.getElementById('reportPeriod');
        if (reportPeriodInput) {
            reportPeriodInput.value = DateUtils.toInputFormat(currentPeriod.startDate).substring(0, 7);
        }
    }
    
    /**
     * Mostra/esconde loading
     */
    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.toggle('active', show);
        }
    }
    
    /**
     * Mostra erro para o usuário
     */
    showError(message) {
        alert('Erro: ' + message);
        // Em um sistema real, usaria um componente de notificação mais elegante
    }
    
    /**
     * Mostra sucesso para o usuário
     */
    showSuccess(message) {
        alert('Sucesso: ' + message);
        // Em um sistema real, usaria um componente de notificação mais elegante
    }
    
    /**
     * Troca de view
     */
    showView(viewName) {
        // Atualizar navegação
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeNavItem = document.querySelector(`[data-view="${viewName}"]`);
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }
        
        // Mostrar view
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        
        const targetView = document.getElementById(`${viewName}-view`);
        if (targetView) {
            targetView.classList.add('active');
        }
        
        this.currentView = viewName;
        
        // Atualizar dados da view se necessário
        this.refreshCurrentView();
    }
    
    /**
     * Atualiza dados da view atual
     */
    refreshCurrentView() {
        switch (this.currentView) {
            case 'dashboard':
                this.dashboardView.update();
                break;
            case 'transactions':
                this.transactionView.update();
                break;
            case 'accounts':
                this.loadAccountsTree();
                break;
            case 'reports':
                this.reportView.update();
                break;
            case 'settings':
                this.loadSettings();
                break;
        }
    }
    
    /**
     * Atualiza dashboard
     */
    updateDashboard() {
        try {
            // Calcular totais
            const assets = this.chartOfAccounts.getTotalByType('ATIVO');
            const liabilities = this.chartOfAccounts.getTotalByType('PASSIVO');
            const equity = this.chartOfAccounts.getTotalByType('PL');
            const revenues = this.chartOfAccounts.getTotalByType('RECEITA');
            const expenses = this.chartOfAccounts.getTotalByType('DESPESA');
            const netResult = revenues - expenses;
            
            // Atualizar elementos do dashboard
            this.updateElement('dashboardAssets', NumberUtils.formatCurrency(assets));
            this.updateElement('dashboardLiabilities', NumberUtils.formatCurrency(liabilities));
            this.updateElement('dashboardEquity', NumberUtils.formatCurrency(equity));
            this.updateElement('dashboardRevenues', NumberUtils.formatCurrency(revenues));
            this.updateElement('dashboardExpenses', NumberUtils.formatCurrency(expenses));
            this.updateElement('dashboardNetResult', NumberUtils.formatCurrency(netResult));
            
            // Atualizar sidebar
            this.updateElement('totalAssets', NumberUtils.formatCurrency(assets));
            this.updateElement('netResult', NumberUtils.formatCurrency(netResult));
            
            // Aplicar classes de cor
            const netResultElement = document.getElementById('dashboardNetResult');
            if (netResultElement) {
                netResultElement.className = netResult >= 0 ? 'positive' : 'negative';
            }
            
        } catch (error) {
            console.error('Erro ao atualizar dashboard:', error);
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
     * Carrega tabela de transações
     */
    loadTransactionsTable() {
        try {
            const tbody = document.getElementById('transactionsTableBody');
            if (!tbody) return;
            
            const transactions = this.transactionController.getAll();
            
            tbody.innerHTML = '';
            
            transactions.forEach(transaction => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${transaction.getFormattedDate()}</td>
                    <td>${transaction.description}</td>
                    <td>${transaction.getFormattedTotalDebit()}</td>
                    <td>${transaction.getFormattedTotalCredit()}</td>
                    <td>
                        <div class="transaction-actions">
                            <button class="btn-icon btn-edit" onclick="app.editTransaction('${transaction.id}')" title="Editar">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-icon btn-delete" onclick="app.deleteTransaction('${transaction.id}')" title="Excluir">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
            
        } catch (error) {
            console.error('Erro ao carregar tabela de transações:', error);
        }
    }
    
    /**
     * Carrega árvore de contas
     */
    loadAccountsTree() {
        try {
            const container = document.getElementById('accountsTree');
            if (!container) return;
            
            const hierarchy = this.chartOfAccounts.getHierarchicalStructure();
            
            container.innerHTML = '';
            
            this.renderAccountHierarchy(hierarchy, container, 0);
            
        } catch (error) {
            console.error('Erro ao carregar árvore de contas:', error);
        }
    }
    
    /**
     * Renderiza hierarquia de contas
     */
    renderAccountHierarchy(accounts, container, level) {
        accounts.forEach(account => {
            const div = document.createElement('div');
            div.className = `account-item account-level-${level}`;
            div.innerHTML = `
                <div class="account-info">
                    <span class="account-code">${account.code}</span>
                    <span class="account-name">${account.name}</span>
                </div>
                <span class="account-balance">${NumberUtils.formatCurrency(account.balance)}</span>
            `;
            
            container.appendChild(div);
            
            if (account.children && account.children.length > 0) {
                this.renderAccountHierarchy(account.children, container, level + 1);
            }
        });
    }
    
    /**
     * Abre modal de transação
     */
    openTransactionModal(transactionId = null) {
        const modal = document.getElementById('transactionModal');
        const form = document.getElementById('transactionForm');
        
        // Limpar formulário
        form.reset();
        
        // Definir data atual
        const dateInput = document.getElementById('transactionDate');
        if (dateInput) {
            dateInput.value = DateUtils.toInputFormat(new Date());
        }
        
        // Limpar lançamentos
        const container = document.getElementById('entriesContainer');
        container.innerHTML = '';
        
        // Adicionar dois lançamentos iniciais
        this.addEntryRow();
        this.addEntryRow();
        
        // Se for edição, carregar dados
        if (transactionId) {
            this.loadTransactionForEdit(transactionId);
        }
        
        modal.classList.add('active');
    }
    
    /**
     * Fecha modal de transação
     */
    closeTransactionModal() {
        const modal = document.getElementById('transactionModal');
        modal.classList.remove('active');
    }
    
    /**
     * Adiciona linha de lançamento
     */
    addEntryRow() {
        const container = document.getElementById('entriesContainer');
        const entryDiv = document.createElement('div');
        entryDiv.className = 'entry-row';
        
        // Gerar opções de contas
        const accountOptions = this.generateAccountOptions();
        
        entryDiv.innerHTML = `
            <div class="form-group">
                <select class="entry-account" required>
                    <option value="">Selecione a conta...</option>
                    ${accountOptions}
                </select>
            </div>
            <div class="form-group">
                <input type="number" class="entry-debit" placeholder="Débito" step="0.01" min="0">
            </div>
            <div class="form-group">
                <input type="number" class="entry-credit" placeholder="Crédito" step="0.01" min="0">
            </div>
            <button type="button" class="remove-entry" onclick="this.parentElement.remove(); app.updateTransactionTotals();">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        container.appendChild(entryDiv);
        
        // Adicionar event listeners para atualizar totais
        const debitInput = entryDiv.querySelector('.entry-debit');
        const creditInput = entryDiv.querySelector('.entry-credit');
        
        [debitInput, creditInput].forEach(input => {
            input.addEventListener('input', () => {
                this.updateTransactionTotals();
            });
            
            input.addEventListener('change', () => {
                // Garantir que não há débito e crédito simultaneamente
                if (input.value && input.value > 0) {
                    const otherInput = input === debitInput ? creditInput : debitInput;
                    otherInput.value = '';
                }
                this.updateTransactionTotals();
            });
        });
    }
    
    /**
     * Gera opções de contas para select
     */
    generateAccountOptions() {
        const accounts = this.chartOfAccounts.getAnalyticAccounts();
        return accounts.map(account => 
            `<option value="${account.code}">${account.code} - ${account.name}</option>`
        ).join('');
    }
    
    /**
     * Atualiza totais da transação
     */
    updateTransactionTotals() {
        const entries = document.querySelectorAll('.entry-row');
        let totalDebit = 0;
        let totalCredit = 0;
        
        entries.forEach(entry => {
            const debit = parseFloat(entry.querySelector('.entry-debit').value) || 0;
            const credit = parseFloat(entry.querySelector('.entry-credit').value) || 0;
            
            totalDebit += debit;
            totalCredit += credit;
        });
        
        // Atualizar elementos
        this.updateElement('totalDebit', NumberUtils.formatCurrency(totalDebit));
        this.updateElement('totalCredit', NumberUtils.formatCurrency(totalCredit));
        
        const difference = Math.abs(totalDebit - totalCredit);
        this.updateElement('balanceDifference', NumberUtils.formatCurrency(difference));
        
        // Aplicar classe de balanceamento
        const balanceElement = document.getElementById('balanceDifference');
        if (balanceElement) {
            const isBalanced = difference < 0.01;
            balanceElement.parentElement.className = `total-item balance-check ${isBalanced ? 'balanced' : 'unbalanced'}`;
        }
    }
    
    /**
     * Salva transação
     */
    async saveTransaction() {
        try {
            this.showLoading(true);
            
            // Coletar dados do formulário
            const date = document.getElementById('transactionDate').value;
            const description = document.getElementById('transactionDescription').value;
            
            // Coletar lançamentos
            const entries = [];
            const entryRows = document.querySelectorAll('.entry-row');
            
            entryRows.forEach(row => {
                const accountCode = row.querySelector('.entry-account').value;
                const debitAmount = parseFloat(row.querySelector('.entry-debit').value) || 0;
                const creditAmount = parseFloat(row.querySelector('.entry-credit').value) || 0;
                
                if (accountCode && (debitAmount > 0 || creditAmount > 0)) {
                    entries.push(new Entry(accountCode, debitAmount, creditAmount));
                }
            });
            
            // Criar transação
            const result = this.transactionController.create(date, description, entries);
            
            if (result.success) {
                this.showSuccess('Transação salva com sucesso!');
                this.closeTransactionModal();
                this.refreshCurrentView();
                this.updateDashboard();
            }
            
        } catch (error) {
            console.error('Erro ao salvar transação:', error);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }
    
    /**
     * Edita transação
     */
    editTransaction(transactionId) {
        this.openTransactionModal(transactionId);
    }
    
    /**
     * Exclui transação
     */
    async deleteTransaction(transactionId) {
        if (!confirm('Tem certeza que deseja excluir esta transação?')) {
            return;
        }
        
        try {
            this.showLoading(true);
            
            const result = this.transactionController.delete(transactionId);
            
            if (result.success) {
                this.showSuccess('Transação excluída com sucesso!');
                this.refreshCurrentView();
                this.updateDashboard();
            }
            
        } catch (error) {
            console.error('Erro ao excluir transação:', error);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }
    
    /**
     * Exporta backup
     */
    async exportBackup() {
        try {
            this.showLoading(true);
            StorageService.exportData();
            this.showSuccess('Backup exportado com sucesso!');
        } catch (error) {
            console.error('Erro ao exportar backup:', error);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }
    
    /**
     * Importa backup
     */
    async importBackup(file) {
        try {
            this.showLoading(true);
            
            const result = await StorageService.importData(file);
            
            if (result.success) {
                this.showSuccess(`Backup restaurado com sucesso! ${result.restoredKeys} itens restaurados.`);
                
                // Recarregar aplicação
                location.reload();
            }
            
        } catch (error) {
            console.error('Erro ao importar backup:', error);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }
    
    /**
     * Salva informações da empresa
     */
    saveCompanyInfo() {
        try {
            const name = document.getElementById('companyName').value;
            const cnpj = document.getElementById('companyCnpj').value;
            
            this.companyInfo = { name, cnpj };
            
            StorageService.save(StorageService.STORAGE_KEYS.COMPANY, this.companyInfo);
            
            this.updateCompanyDisplay();
            this.showSuccess('Informações da empresa salvas com sucesso!');
            
        } catch (error) {
            console.error('Erro ao salvar informações da empresa:', error);
            this.showError(error.message);
        }
    }
    
    /**
     * Atualiza exibição da empresa
     */
    updateCompanyDisplay() {
        const nameElement = document.querySelector('.company-info h3');
        const cnpjElement = document.querySelector('.company-info p');
        
        if (nameElement) {
            nameElement.textContent = this.companyInfo.name || 'Empresa Exemplo Ltda';
        }
        
        if (cnpjElement) {
            cnpjElement.textContent = `CNPJ: ${this.companyInfo.cnpj || '00.000.000/0001-00'}`;
        }
    }
    
    /**
     * Carrega configurações
     */
    loadSettings() {
        const nameInput = document.getElementById('companyName');
        const cnpjInput = document.getElementById('companyCnpj');
        
        if (nameInput) {
            nameInput.value = this.companyInfo.name || '';
        }
        
        if (cnpjInput) {
            cnpjInput.value = this.companyInfo.cnpj || '';
        }
    }
    
    /**
     * Gera relatório
     */
    generateReport() {
        try {
            const reportType = document.getElementById('reportType').value;
            const reportPeriod = document.getElementById('reportPeriod').value;
            
            if (!reportPeriod) {
                this.showError('Selecione um período para o relatório');
                return;
            }
            
            // Converter período para datas
            const [year, month] = reportPeriod.split('-');
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0);
            
            const period = { startDate, endDate };
            
            // Gerar relatório baseado no tipo
            let reportData;
            
            switch (reportType) {
                case 'balance-sheet':
                    reportData = new BalanceSheet(this.chartOfAccounts, this.transactionController.transactions, period);
                    break;
                case 'income-statement':
                    reportData = new IncomeStatement(this.chartOfAccounts, this.transactionController.transactions, period);
                    break;
                case 'cash-flow':
                    reportData = new CashFlowStatement(this.chartOfAccounts, this.transactionController.transactions, period);
                    break;
                case 'trial-balance':
                    reportData = new TrialBalance(this.chartOfAccounts, this.transactionController.transactions, period);
                    break;
                default:
                    this.showError('Tipo de relatório não suportado');
                    return;
            }
            
            // Exibir relatório
            this.displayReport(reportData, reportType);
            
        } catch (error) {
            console.error('Erro ao gerar relatório:', error);
            this.showError(error.message);
        }
    }
    
    /**
     * Exibe relatório na tela
     */
    displayReport(reportData, reportType) {
        const container = document.getElementById('reportContent');
        if (!container) return;
        
        // Implementação simplificada - em um sistema real seria mais elaborada
        container.innerHTML = `
            <div class="report-header">
                <h3 class="report-title">${this.getReportTitle(reportType)}</h3>
                <p class="report-subtitle">${this.companyInfo.name}</p>
                <p class="report-period">Período: ${DateUtils.formatDate(new Date(), 'MMMM yyyy')}</p>
            </div>
            <div class="report-body">
                <pre>${JSON.stringify(reportData.data, null, 2)}</pre>
            </div>
        `;
    }
    
    /**
     * Retorna título do relatório
     */
    getReportTitle(reportType) {
        const titles = {
            'balance-sheet': 'Balanço Patrimonial',
            'income-statement': 'Demonstração do Resultado do Exercício',
            'cash-flow': 'Demonstração dos Fluxos de Caixa',
            'trial-balance': 'Balancete de Verificação'
        };
        
        return titles[reportType] || 'Relatório';
    }
    
    /**
     * Exporta relatório para PDF
     */
    exportReportToPDF() {
        try {
            const reportType = document.getElementById('reportType').value;
            const reportContent = document.getElementById('reportContent');
            
            if (!reportContent.innerHTML.trim()) {
                this.showError('Gere um relatório primeiro');
                return;
            }
            
            // Usar PDFGenerator (implementação simplificada)
            PDFGenerator.generateReport({}, reportType, this.companyInfo);
            
            this.showSuccess('PDF gerado com sucesso!');
            
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            this.showError(error.message);
        }
    }
}

// Inicializar aplicação quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ContabilApp();
});