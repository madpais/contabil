/**
 * View de Transações - Gerencia a interface de lançamentos contábeis
 */
class TransactionView {
    constructor(app) {
        this.app = app;
        this.currentEditingId = null;
        this.filters = {
            dateFrom: null,
            dateTo: null,
            description: ''
        };
        this.init();
    }
    
    /**
     * Inicializa a view de transações
     */
    init() {
        this.setupEventListeners();
        this.setupFilters();
        this.loadTransactions();
    }
    
    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Botão nova transação
        const newTransactionBtn = document.getElementById('newTransactionBtn');
        if (newTransactionBtn) {
            newTransactionBtn.addEventListener('click', () => {
                this.openTransactionModal();
            });
        }
        
        // Filtros
        const filterBtn = document.getElementById('filterBtn');
        if (filterBtn) {
            filterBtn.addEventListener('click', () => {
                this.applyFilters();
            });
        }
        
        // Enter nos campos de filtro
        ['dateFrom', 'dateTo', 'searchDescription'].forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.applyFilters();
                    }
                });
            }
        });
        
        // Modal de transação
        this.setupTransactionModal();
    }
    
    /**
     * Configura modal de transação
     */
    setupTransactionModal() {
        const modal = document.getElementById('transactionModal');
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = document.getElementById('cancelTransactionBtn');
        const form = document.getElementById('transactionForm');
        const addEntryBtn = document.getElementById('addEntryBtn');
        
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
     * Configura filtros
     */
    setupFilters() {
        // Definir datas padrão (mês atual)
        const currentPeriod = DateUtils.getCurrentPeriod();
        
        const dateFromInput = document.getElementById('dateFrom');
        const dateToInput = document.getElementById('dateTo');
        
        if (dateFromInput) {
            dateFromInput.value = DateUtils.toInputFormat(currentPeriod.startDate);
        }
        
        if (dateToInput) {
            dateToInput.value = DateUtils.toInputFormat(currentPeriod.endDate);
        }
    }
    
    /**
     * Carrega e exibe transações
     */
    loadTransactions() {
        try {
            let transactions;
            
            // Aplicar filtros se definidos
            if (this.filters.dateFrom && this.filters.dateTo) {
                transactions = this.app.transactionController.getByPeriod(
                    this.filters.dateFrom,
                    this.filters.dateTo
                );
            } else {
                transactions = this.app.transactionController.getAll();
            }
            
            // Filtrar por descrição se definida
            if (this.filters.description) {
                transactions = transactions.filter(transaction =>
                    transaction.description.toLowerCase().includes(this.filters.description.toLowerCase())
                );
            }
            
            this.renderTransactionsTable(transactions);
            this.updateTransactionStats(transactions);
            
        } catch (error) {
            console.error('Erro ao carregar transações:', error);
            this.showError('Erro ao carregar transações: ' + error.message);
        }
    }
    
    /**
     * Renderiza tabela de transações
     */
    renderTransactionsTable(transactions) {
        const tbody = document.getElementById('transactionsTableBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (transactions.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center">
                        <div style="padding: 2rem; color: var(--text-muted);">
                            <i class="fas fa-inbox" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                            <p>Nenhuma transação encontrada</p>
                            <button class="btn-primary" onclick="app.transactionView.openTransactionModal()">
                                <i class="fas fa-plus"></i>
                                Criar primeira transação
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }
        
        transactions.forEach(transaction => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${transaction.getFormattedDate()}</td>
                <td>
                    <div class="transaction-description">
                        <strong>${this.truncateText(transaction.description, 50)}</strong>
                        <small class="transaction-id">ID: ${transaction.id.substring(0, 8)}...</small>
                    </div>
                </td>
                <td class="text-right">
                    <span class="amount-debit">${transaction.getFormattedTotalDebit()}</span>
                </td>
                <td class="text-right">
                    <span class="amount-credit">${transaction.getFormattedTotalCredit()}</span>
                </td>
                <td>
                    <div class="transaction-actions">
                        <button class="btn-icon btn-edit" onclick="app.transactionView.editTransaction('${transaction.id}')" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-delete" onclick="app.transactionView.deleteTransaction('${transaction.id}')" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>
                        <button class="btn-icon btn-view" onclick="app.transactionView.viewTransaction('${transaction.id}')" title="Visualizar">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </td>
            `;
            
            // Adicionar classe para transações não balanceadas
            if (!transaction.isBalanced) {
                row.classList.add('transaction-unbalanced');
            }
            
            tbody.appendChild(row);
        });
    }
    
    /**
     * Atualiza estatísticas das transações
     */
    updateTransactionStats(transactions) {
        const stats = {
            total: transactions.length,
            totalValue: transactions.reduce((sum, t) => sum + t.totalDebit, 0),
            averageValue: 0,
            unbalanced: transactions.filter(t => !t.isBalanced).length
        };
        
        stats.averageValue = stats.total > 0 ? stats.totalValue / stats.total : 0;
        
        // Atualizar elementos de estatísticas (se existirem)
        this.updateStatsDisplay(stats);
    }
    
    /**
     * Atualiza exibição de estatísticas
     */
    updateStatsDisplay(stats) {
        // Criar ou atualizar painel de estatísticas
        let statsPanel = document.getElementById('transactionStats');
        if (!statsPanel) {
            statsPanel = document.createElement('div');
            statsPanel.id = 'transactionStats';
            statsPanel.className = 'transaction-stats';
            
            const filtersSection = document.querySelector('.filters-section');
            if (filtersSection) {
                filtersSection.insertAdjacentElement('afterend', statsPanel);
            }
        }
        
        statsPanel.innerHTML = `
            <div class="stats-grid">
                <div class="stat-item">
                    <span class="stat-value">${stats.total}</span>
                    <span class="stat-label">Transações</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${NumberUtils.formatCurrency(stats.totalValue)}</span>
                    <span class="stat-label">Volume Total</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${NumberUtils.formatCurrency(stats.averageValue)}</span>
                    <span class="stat-label">Valor Médio</span>
                </div>
                ${stats.unbalanced > 0 ? `
                <div class="stat-item stat-warning">
                    <span class="stat-value">${stats.unbalanced}</span>
                    <span class="stat-label">Não Balanceadas</span>
                </div>
                ` : ''}
            </div>
        `;
    }
    
    /**
     * Aplica filtros
     */
    applyFilters() {
        const dateFrom = document.getElementById('dateFrom').value;
        const dateTo = document.getElementById('dateTo').value;
        const description = document.getElementById('searchDescription').value;
        
        this.filters = {
            dateFrom: dateFrom ? new Date(dateFrom) : null,
            dateTo: dateTo ? new Date(dateTo) : null,
            description: description.trim()
        };
        
        this.loadTransactions();
    }
    
    /**
     * Limpa filtros
     */
    clearFilters() {
        document.getElementById('dateFrom').value = '';
        document.getElementById('dateTo').value = '';
        document.getElementById('searchDescription').value = '';
        
        this.filters = {
            dateFrom: null,
            dateTo: null,
            description: ''
        };
        
        this.loadTransactions();
    }
    
    /**
     * Abre modal de transação
     */
    openTransactionModal(transactionId = null) {
        const modal = document.getElementById('transactionModal');
        const form = document.getElementById('transactionForm');
        const modalTitle = modal.querySelector('.modal-header h3');
        
        // Limpar formulário
        form.reset();
        this.currentEditingId = transactionId;
        
        // Definir título
        if (modalTitle) {
            modalTitle.textContent = transactionId ? 'Editar Lançamento' : 'Novo Lançamento';
        }
        
        // Definir data atual
        const dateInput = document.getElementById('transactionDate');
        if (dateInput && !transactionId) {
            dateInput.value = DateUtils.toInputFormat(new Date());
        }
        
        // Limpar lançamentos
        const container = document.getElementById('entriesContainer');
        container.innerHTML = '';
        
        // Se for edição, carregar dados
        if (transactionId) {
            this.loadTransactionForEdit(transactionId);
        } else {
            // Adicionar dois lançamentos iniciais
            this.addEntryRow();
            this.addEntryRow();
        }
        
        modal.classList.add('active');
        
        // Focar no primeiro campo
        setTimeout(() => {
            const firstInput = modal.querySelector('input, select');
            if (firstInput) {
                firstInput.focus();
            }
        }, 100);
    }
    
    /**
     * Carrega transação para edição
     */
    loadTransactionForEdit(transactionId) {
        try {
            const transaction = this.app.transactionController.findById(transactionId);
            if (!transaction) {
                throw new Error('Transação não encontrada');
            }
            
            // Preencher campos básicos
            document.getElementById('transactionDate').value = DateUtils.toInputFormat(transaction.date);
            document.getElementById('transactionDescription').value = transaction.description;
            
            // Adicionar lançamentos
            transaction.entries.forEach(entry => {
                this.addEntryRow(entry);
            });
            
            // Atualizar totais
            this.updateTransactionTotals();
            
        } catch (error) {
            console.error('Erro ao carregar transação para edição:', error);
            this.showError('Erro ao carregar transação: ' + error.message);
        }
    }
    
    /**
     * Fecha modal de transação
     */
    closeTransactionModal() {
        const modal = document.getElementById('transactionModal');
        modal.classList.remove('active');
        this.currentEditingId = null;
    }
    
    /**
     * Adiciona linha de lançamento
     */
    addEntryRow(entryData = null) {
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
            <button type="button" class="remove-entry" title="Remover lançamento">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        container.appendChild(entryDiv);
        
        // Preencher dados se fornecidos
        if (entryData) {
            entryDiv.querySelector('.entry-account').value = entryData.accountCode;
            entryDiv.querySelector('.entry-debit').value = entryData.debitAmount || '';
            entryDiv.querySelector('.entry-credit').value = entryData.creditAmount || '';
        }
        
        // Configurar event listeners
        this.setupEntryRowEvents(entryDiv);
    }
    
    /**
     * Configura eventos de uma linha de lançamento
     */
    setupEntryRowEvents(entryDiv) {
        const debitInput = entryDiv.querySelector('.entry-debit');
        const creditInput = entryDiv.querySelector('.entry-credit');
        const removeBtn = entryDiv.querySelector('.remove-entry');
        
        // Atualizar totais ao digitar
        [debitInput, creditInput].forEach(input => {
            input.addEventListener('input', () => {
                this.updateTransactionTotals();
            });
            
            input.addEventListener('change', () => {
                // Garantir que não há débito e crédito simultaneamente
                if (input.value && parseFloat(input.value) > 0) {
                    const otherInput = input === debitInput ? creditInput : debitInput;
                    otherInput.value = '';
                }
                this.updateTransactionTotals();
            });
        });
        
        // Remover linha
        removeBtn.addEventListener('click', () => {
            if (document.querySelectorAll('.entry-row').length > 2) {
                entryDiv.remove();
                this.updateTransactionTotals();
            } else {
                this.showError('Uma transação deve ter pelo menos 2 lançamentos');
            }
        });
        
        // Validação da conta
        const accountSelect = entryDiv.querySelector('.entry-account');
        accountSelect.addEventListener('change', () => {
            this.validateAccountSelection(accountSelect);
        });
    }
    
    /**
     * Valida seleção de conta
     */
    validateAccountSelection(selectElement) {
        const accountCode = selectElement.value;
        if (!accountCode) return;
        
        const account = this.app.chartOfAccounts.getAccount(accountCode);
        if (!account) {
            this.showError('Conta não encontrada');
            selectElement.value = '';
            return;
        }
        
        if (!account.isAnalytic()) {
            this.showError('Apenas contas analíticas podem receber lançamentos');
            selectElement.value = '';
            return;
        }
        
        if (!account.isActive) {
            this.showError('Conta inativa não pode receber lançamentos');
            selectElement.value = '';
            return;
        }
    }
    
    /**
     * Gera opções de contas para select
     */
    generateAccountOptions() {
        const accounts = this.app.chartOfAccounts.getAnalyticAccounts()
            .filter(account => account.isActive)
            .sort((a, b) => a.code.localeCompare(b.code));
        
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
            
            // Habilitar/desabilitar botão de salvar
            const saveBtn = document.getElementById('saveTransactionBtn');
            if (saveBtn) {
                saveBtn.disabled = !isBalanced;
                saveBtn.title = isBalanced ? 'Salvar transação' : 'Transação deve estar balanceada';
            }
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
            
            // Validar campos obrigatórios
            if (!date) {
                throw new Error('Data é obrigatória');
            }
            
            if (!description.trim()) {
                throw new Error('Descrição é obrigatória');
            }
            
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
            
            if (entries.length < 2) {
                throw new Error('Uma transação deve ter pelo menos 2 lançamentos');
            }
            
            // Salvar ou atualizar transação
            let result;
            if (this.currentEditingId) {
                result = this.app.transactionController.update(this.currentEditingId, date, description, entries);
            } else {
                result = this.app.transactionController.create(date, description, entries);
            }
            
            if (result.success) {
                this.showSuccess(this.currentEditingId ? 'Transação atualizada com sucesso!' : 'Transação criada com sucesso!');
                
                // Mostrar avisos se houver
                if (result.warnings && result.warnings.length > 0) {
                    this.showWarning('Avisos: ' + result.warnings.join(', '));
                }
                
                this.closeTransactionModal();
                this.loadTransactions();
                this.app.updateDashboard();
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
     * Visualiza transação
     */
    viewTransaction(transactionId) {
        try {
            const transaction = this.app.transactionController.findById(transactionId);
            if (!transaction) {
                throw new Error('Transação não encontrada');
            }
            
            // Criar modal de visualização
            this.showTransactionDetails(transaction);
            
        } catch (error) {
            console.error('Erro ao visualizar transação:', error);
            this.showError(error.message);
        }
    }
    
    /**
     * Mostra detalhes da transação
     */
    showTransactionDetails(transaction) {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Detalhes da Transação</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="transaction-details">
                        <div class="detail-row">
                            <strong>ID:</strong> ${transaction.id}
                        </div>
                        <div class="detail-row">
                            <strong>Data:</strong> ${transaction.getFormattedDate()}
                        </div>
                        <div class="detail-row">
                            <strong>Descrição:</strong> ${transaction.description}
                        </div>
                        <div class="detail-row">
                            <strong>Status:</strong> ${transaction.isBalanced ? 'Balanceada' : 'Não Balanceada'}
                        </div>
                        <div class="detail-row">
                            <strong>Criada em:</strong> ${DateUtils.formatDate(transaction.createdAt, 'dd/MM/yyyy HH:mm')}
                        </div>
                        <div class="detail-row">
                            <strong>Atualizada em:</strong> ${DateUtils.formatDate(transaction.updatedAt, 'dd/MM/yyyy HH:mm')}
                        </div>
                    </div>
                    
                    <h4>Lançamentos</h4>
                    <table class="entries-table">
                        <thead>
                            <tr>
                                <th>Conta</th>
                                <th>Débito</th>
                                <th>Crédito</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${transaction.entries.map(entry => {
                                const account = this.app.chartOfAccounts.getAccount(entry.accountCode);
                                return `
                                    <tr>
                                        <td>${entry.accountCode} - ${account ? account.name : 'Conta não encontrada'}</td>
                                        <td class="text-right">${entry.debitAmount > 0 ? NumberUtils.formatCurrency(entry.debitAmount) : '-'}</td>
                                        <td class="text-right">${entry.creditAmount > 0 ? NumberUtils.formatCurrency(entry.creditAmount) : '-'}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th>Totais</th>
                                <th class="text-right">${transaction.getFormattedTotalDebit()}</th>
                                <th class="text-right">${transaction.getFormattedTotalCredit()}</th>
                            </tr>
                        </tfoot>
                    </table>
                </div>
                <div class="modal-actions">
                    <button class="btn-secondary close-details">Fechar</button>
                    <button class="btn-primary" onclick="app.transactionView.editTransaction('${transaction.id}'); this.closest('.modal').remove();">Editar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Event listeners
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.querySelector('.close-details').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }
    
    /**
     * Exclui transação
     */
    async deleteTransaction(transactionId) {
        try {
            const transaction = this.app.transactionController.findById(transactionId);
            if (!transaction) {
                throw new Error('Transação não encontrada');
            }
            
            const confirmMessage = `Tem certeza que deseja excluir esta transação?\n\n` +
                `Data: ${transaction.getFormattedDate()}\n` +
                `Descrição: ${transaction.description}\n` +
                `Valor: ${transaction.getFormattedTotalDebit()}`;
            
            if (!confirm(confirmMessage)) {
                return;
            }
            
            this.showLoading(true);
            
            const result = this.app.transactionController.delete(transactionId);
            
            if (result.success) {
                this.showSuccess('Transação excluída com sucesso!');
                this.loadTransactions();
                this.app.updateDashboard();
            }
            
        } catch (error) {
            console.error('Erro ao excluir transação:', error);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }
    
    /**
     * Utilitários
     */
    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }
    
    truncateText(text, maxLength) {
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }
    
    showLoading(show) {
        this.app.showLoading(show);
    }
    
    showError(message) {
        this.app.showError(message);
    }
    
    showSuccess(message) {
        this.app.showSuccess(message);
    }
    
    showWarning(message) {
        alert('Aviso: ' + message);
    }
    
    /**
     * Atualiza a view
     */
    update() {
        this.loadTransactions();
    }
    
    /**
     * Limpa recursos da view
     */
    destroy() {
        // Limpar event listeners específicos se necessário
    }
}