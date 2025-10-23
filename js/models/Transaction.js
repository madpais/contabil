/**
 * Classe Entry - Representa um lançamento individual (débito ou crédito)
 */
class Entry {
    constructor(accountCode, debitAmount = 0, creditAmount = 0) {
        this.accountCode = accountCode;
        this.debitAmount = this.validateAmount(debitAmount);
        this.creditAmount = this.validateAmount(creditAmount);
        
        this.validate();
    }
    
    /**
     * Valida valores monetários
     */
    validateAmount(amount) {
        if (typeof amount !== 'number' || amount < 0) {
            throw new Error('Valores devem ser números não negativos');
        }
        return Math.round(amount * 100) / 100; // Arredonda para 2 casas decimais
    }
    
    /**
     * Valida o lançamento
     */
    validate() {
        if (!this.accountCode) {
            throw new Error('Código da conta é obrigatório');
        }
        
        if (this.debitAmount > 0 && this.creditAmount > 0) {
            throw new Error('Um lançamento não pode ter débito e crédito simultaneamente');
        }
        
        if (this.debitAmount === 0 && this.creditAmount === 0) {
            throw new Error('Um lançamento deve ter valor de débito ou crédito');
        }
    }
    
    /**
     * Retorna o valor do lançamento
     */
    getAmount() {
        return this.debitAmount > 0 ? this.debitAmount : this.creditAmount;
    }
    
    /**
     * Verifica se é lançamento a débito
     */
    isDebit() {
        return this.debitAmount > 0;
    }
    
    /**
     * Verifica se é lançamento a crédito
     */
    isCredit() {
        return this.creditAmount > 0;
    }
    
    /**
     * Retorna representação JSON
     */
    toJSON() {
        return {
            accountCode: this.accountCode,
            debitAmount: this.debitAmount,
            creditAmount: this.creditAmount
        };
    }
    
    /**
     * Cria instância a partir de JSON
     */
    static fromJSON(json) {
        return new Entry(json.accountCode, json.debitAmount, json.creditAmount);
    }
}

/**
 * Classe Transaction - Representa uma transação contábil completa
 * Implementa o método de partidas dobradas
 */
class Transaction {
    constructor(date, description, entries = []) {
        this.id = this.generateId();
        this.date = new Date(date);
        this.description = description;
        this.entries = entries.map(entry => entry instanceof Entry ? entry : Entry.fromJSON(entry));
        this.totalDebit = 0;
        this.totalCredit = 0;
        this.isBalanced = false;
        this.createdAt = new Date();
        this.updatedAt = new Date();
        
        this.calculateTotals();
        this.validate();
    }
    
    /**
     * Gera ID único para a transação
     */
    generateId() {
        return 'TXN_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    /**
     * Adiciona um lançamento à transação
     */
    addEntry(accountCode, debitAmount = 0, creditAmount = 0) {
        const entry = new Entry(accountCode, debitAmount, creditAmount);
        this.entries.push(entry);
        this.calculateTotals();
        this.updatedAt = new Date();
        return this;
    }
    
    /**
     * Remove um lançamento da transação
     */
    removeEntry(index) {
        if (index >= 0 && index < this.entries.length) {
            this.entries.splice(index, 1);
            this.calculateTotals();
            this.updatedAt = new Date();
        }
        return this;
    }
    
    /**
     * Calcula totais de débito e crédito
     */
    calculateTotals() {
        this.totalDebit = this.entries.reduce((sum, entry) => sum + entry.debitAmount, 0);
        this.totalCredit = this.entries.reduce((sum, entry) => sum + entry.creditAmount, 0);
        this.isBalanced = Math.abs(this.totalDebit - this.totalCredit) < 0.01; // Tolerância para arredondamento
    }
    
    /**
     * Valida a transação
     */
    validate() {
        if (!this.description || this.description.trim() === '') {
            throw new Error('Descrição da transação é obrigatória');
        }
        
        if (!(this.date instanceof Date) || isNaN(this.date)) {
            throw new Error('Data da transação é inválida');
        }
        
        if (this.entries.length < 2) {
            throw new Error('Uma transação deve ter pelo menos 2 lançamentos');
        }
        
        if (!this.isBalanced) {
            throw new Error('Transação não está balanceada (débitos ≠ créditos)');
        }
        
        // Validar que não há contas duplicadas
        const accountCodes = this.entries.map(entry => entry.accountCode);
        const uniqueAccounts = new Set(accountCodes);
        if (accountCodes.length !== uniqueAccounts.size) {
            throw new Error('Não é permitido lançamentos duplicados na mesma conta');
        }
    }
    
    /**
     * Retorna a diferença entre débitos e créditos
     */
    getBalanceDifference() {
        return this.totalDebit - this.totalCredit;
    }
    
    /**
     * Retorna total formatado de débitos
     */
    getFormattedTotalDebit() {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(this.totalDebit);
    }
    
    /**
     * Retorna total formatado de créditos
     */
    getFormattedTotalCredit() {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(this.totalCredit);
    }
    
    /**
     * Retorna diferença formatada
     */
    getFormattedBalanceDifference() {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(Math.abs(this.getBalanceDifference()));
    }
    
    /**
     * Retorna data formatada
     */
    getFormattedDate() {
        return this.date.toLocaleDateString('pt-BR');
    }
    
    /**
     * Retorna lançamentos de débito
     */
    getDebitEntries() {
        return this.entries.filter(entry => entry.isDebit());
    }
    
    /**
     * Retorna lançamentos de crédito
     */
    getCreditEntries() {
        return this.entries.filter(entry => entry.isCredit());
    }
    
    /**
     * Verifica se a transação envolve uma conta específica
     */
    involvesAccount(accountCode) {
        return this.entries.some(entry => entry.accountCode === accountCode);
    }
    
    /**
     * Retorna o valor movimentado em uma conta específica
     */
    getAmountForAccount(accountCode) {
        const entry = this.entries.find(entry => entry.accountCode === accountCode);
        return entry ? entry.getAmount() : 0;
    }
    
    /**
     * Verifica se é débito ou crédito para uma conta específica
     */
    isDebitForAccount(accountCode) {
        const entry = this.entries.find(entry => entry.accountCode === accountCode);
        return entry ? entry.isDebit() : false;
    }
    
    /**
     * Clona a transação
     */
    clone() {
        return Transaction.fromJSON(this.toJSON());
    }
    
    /**
     * Retorna representação JSON
     */
    toJSON() {
        return {
            id: this.id,
            date: this.date.toISOString(),
            description: this.description,
            entries: this.entries.map(entry => entry.toJSON()),
            totalDebit: this.totalDebit,
            totalCredit: this.totalCredit,
            isBalanced: this.isBalanced,
            createdAt: this.createdAt.toISOString(),
            updatedAt: this.updatedAt.toISOString()
        };
    }
    
    /**
     * Cria instância a partir de JSON
     */
    static fromJSON(json) {
        const transaction = new Transaction(json.date, json.description, json.entries);
        transaction.id = json.id;
        transaction.createdAt = json.createdAt ? new Date(json.createdAt) : new Date();
        transaction.updatedAt = json.updatedAt ? new Date(json.updatedAt) : new Date();
        return transaction;
    }
    
    /**
     * Retorna string representativa da transação
     */
    toString() {
        return `${this.getFormattedDate()} - ${this.description} (${this.getFormattedTotalDebit()})`;
    }
}