/**
 * Controlador para gestão de contas contábeis
 */
class AccountController {
    constructor(chartOfAccounts) {
        this.chartOfAccounts = chartOfAccounts;
    }
    
    /**
     * Cria nova conta
     */
    create(code, name, type, parentCode = null) {
        try {
            const account = this.chartOfAccounts.addAccount(code, name, type, parentCode);
            this.saveAccounts();
            return { success: true, account };
        } catch (error) {
            throw new Error(`Falha ao criar conta: ${error.message}`);
        }
    }
    
    /**
     * Atualiza conta existente
     */
    update(code, updates) {
        try {
            const account = this.chartOfAccounts.getAccount(code);
            if (!account) {
                throw new Error('Conta não encontrada');
            }
            
            Object.assign(account, updates);
            account.updatedAt = new Date();
            
            this.saveAccounts();
            return { success: true, account };
        } catch (error) {
            throw new Error(`Falha ao atualizar conta: ${error.message}`);
        }
    }
    
    /**
     * Remove conta
     */
    delete(code) {
        try {
            this.chartOfAccounts.removeAccount(code);
            this.saveAccounts();
            return { success: true };
        } catch (error) {
            throw new Error(`Falha ao remover conta: ${error.message}`);
        }
    }
    
    /**
     * Salva plano de contas
     */
    saveAccounts() {
        StorageService.save(StorageService.STORAGE_KEYS.ACCOUNTS, this.chartOfAccounts.toJSON());
    }
}