/**
 * Classe Account - Representa uma conta contábil
 * Implementa validações e métodos para gestão de contas
 */
class Account {
    constructor(code, name, type, parentCode = null) {
        this.code = code;
        this.name = name;
        this.type = type; // ATIVO, PASSIVO, PL, RECEITA, DESPESA
        this.parentCode = parentCode;
        this.balance = 0;
        this.isActive = true;
        this.createdAt = new Date();
        this.updatedAt = new Date();
        
        // Validar dados na criação
        this.validate();
    }
    
    /**
     * Valida o código da conta conforme padrão contábil
     */
    validate() {
        if (!this.code || typeof this.code !== 'string') {
            throw new Error('Código da conta é obrigatório');
        }
        
        if (!this.name || typeof this.name !== 'string') {
            throw new Error('Nome da conta é obrigatório');
        }
        
        if (!this.isValidAccountCode(this.code)) {
            throw new Error('Código da conta deve seguir o padrão hierárquico (ex: 1.1.01.001)');
        }
        
        if (!this.isValidAccountType(this.type)) {
            throw new Error('Tipo de conta inválido. Use: ATIVO, PASSIVO, PL, RECEITA, DESPESA');
        }
    }
    
    /**
     * Valida formato do código da conta
     */
    isValidAccountCode(code) {
        // Padrão: números separados por pontos (ex: 1, 1.1, 1.1.01, 1.1.01.001)
        const pattern = /^(\d+)(\.\d+)*$/;
        return pattern.test(code);
    }
    
    /**
     * Valida tipo da conta
     */
    isValidAccountType(type) {
        const validTypes = ['ATIVO', 'PASSIVO', 'PL', 'RECEITA', 'DESPESA'];
        return validTypes.includes(type);
    }
    
    /**
     * Retorna o nível hierárquico da conta
     */
    getLevel() {
        return this.code.split('.').length;
    }
    
    /**
     * Verifica se é conta sintética (tem filhas)
     */
    isSynthetic() {
        return this.getLevel() < 4; // Contas com menos de 4 níveis são sintéticas
    }
    
    /**
     * Verifica se é conta analítica (não tem filhas)
     */
    isAnalytic() {
        return this.getLevel() >= 4; // Contas com 4 ou mais níveis são analíticas
    }
    
    /**
     * Atualiza o saldo da conta
     */
    updateBalance(amount) {
        if (typeof amount !== 'number') {
            throw new Error('Valor deve ser numérico');
        }
        
        this.balance += amount;
        this.updatedAt = new Date();
    }
    
    /**
     * Define o saldo da conta
     */
    setBalance(amount) {
        if (typeof amount !== 'number') {
            throw new Error('Valor deve ser numérico');
        }
        
        this.balance = amount;
        this.updatedAt = new Date();
    }
    
    /**
     * Retorna o saldo formatado
     */
    getFormattedBalance() {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(this.balance);
    }
    
    /**
     * Verifica se a conta tem saldo devedor
     */
    hasDebitBalance() {
        const debitTypes = ['ATIVO', 'DESPESA'];
        return debitTypes.includes(this.type) ? this.balance >= 0 : this.balance < 0;
    }
    
    /**
     * Verifica se a conta tem saldo credor
     */
    hasCreditBalance() {
        const creditTypes = ['PASSIVO', 'PL', 'RECEITA'];
        return creditTypes.includes(this.type) ? this.balance >= 0 : this.balance < 0;
    }
    
    /**
     * Retorna o saldo absoluto (sempre positivo)
     */
    getAbsoluteBalance() {
        return Math.abs(this.balance);
    }
    
    /**
     * Ativa a conta
     */
    activate() {
        this.isActive = true;
        this.updatedAt = new Date();
    }
    
    /**
     * Desativa a conta
     */
    deactivate() {
        if (this.balance !== 0) {
            throw new Error('Não é possível desativar conta com saldo');
        }
        
        this.isActive = false;
        this.updatedAt = new Date();
    }
    
    /**
     * Retorna representação JSON da conta
     */
    toJSON() {
        return {
            code: this.code,
            name: this.name,
            type: this.type,
            parentCode: this.parentCode,
            balance: this.balance,
            isActive: this.isActive,
            createdAt: this.createdAt.toISOString(),
            updatedAt: this.updatedAt.toISOString()
        };
    }
    
    /**
     * Cria instância a partir de objeto JSON
     */
    static fromJSON(json) {
        const account = new Account(json.code, json.name, json.type, json.parentCode);
        account.balance = json.balance || 0;
        account.isActive = json.isActive !== undefined ? json.isActive : true;
        account.createdAt = json.createdAt ? new Date(json.createdAt) : new Date();
        account.updatedAt = json.updatedAt ? new Date(json.updatedAt) : new Date();
        return account;
    }
    
    /**
     * Clona a conta
     */
    clone() {
        return Account.fromJSON(this.toJSON());
    }
    
    /**
     * Compara duas contas
     */
    equals(other) {
        return other instanceof Account && this.code === other.code;
    }
    
    /**
     * Retorna string representativa da conta
     */
    toString() {
        return `${this.code} - ${this.name} (${this.getFormattedBalance()})`;
    }
}