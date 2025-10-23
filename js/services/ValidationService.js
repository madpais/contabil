/**
 * Classe ValidationService - Serviço de validação para regras de negócio contábeis
 * Implementa validações específicas do sistema contábil
 */
class ValidationService {
    
    /**
     * Valida uma transação contábil completa
     */
    static validateTransaction(transaction) {
        const errors = [];
        const warnings = [];
        
        try {
            // Validação básica da estrutura
            if (!transaction) {
                errors.push('Transação não pode ser nula');
                return { valid: false, errors, warnings };
            }
            
            // Validar data
            const dateValidation = this.validateDate(transaction.date);
            if (!dateValidation.valid) {
                errors.push(...dateValidation.errors);
            }
            
            // Validar descrição
            const descriptionValidation = this.validateDescription(transaction.description);
            if (!descriptionValidation.valid) {
                errors.push(...descriptionValidation.errors);
            }
            
            // Validar lançamentos
            const entriesValidation = this.validateEntries(transaction.entries);
            if (!entriesValidation.valid) {
                errors.push(...entriesValidation.errors);
            }
            warnings.push(...entriesValidation.warnings);
            
            // Validar partidas dobradas
            const doubleEntryValidation = this.validateDoubleEntry(transaction);
            if (!doubleEntryValidation.valid) {
                errors.push(...doubleEntryValidation.errors);
            }
            
            // Validações de negócio específicas
            const businessValidation = this.validateBusinessRules(transaction);
            if (!businessValidation.valid) {
                errors.push(...businessValidation.errors);
            }
            warnings.push(...businessValidation.warnings);
            
        } catch (error) {
            errors.push(`Erro interno na validação: ${error.message}`);
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
    
    /**
     * Valida data da transação
     */
    static validateDate(date) {
        const errors = [];
        
        if (!date) {
            errors.push('Data é obrigatória');
            return { valid: false, errors };
        }
        
        const transactionDate = new Date(date);
        
        if (isNaN(transactionDate.getTime())) {
            errors.push('Data inválida');
            return { valid: false, errors };
        }
        
        // Verificar se a data não é muito antiga (mais de 10 anos)
        const tenYearsAgo = new Date();
        tenYearsAgo.setFullYear(tenYearsAgo.getFullYear() - 10);
        
        if (transactionDate < tenYearsAgo) {
            errors.push('Data muito antiga (mais de 10 anos)');
        }
        
        // Verificar se a data não é futura (mais de 1 dia)
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        if (transactionDate > tomorrow) {
            errors.push('Data não pode ser futura');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valida descrição da transação
     */
    static validateDescription(description) {
        const errors = [];
        
        if (!description || typeof description !== 'string') {
            errors.push('Descrição é obrigatória');
            return { valid: false, errors };
        }
        
        const trimmedDescription = description.trim();
        
        if (trimmedDescription.length === 0) {
            errors.push('Descrição não pode estar vazia');
        }
        
        if (trimmedDescription.length < 3) {
            errors.push('Descrição deve ter pelo menos 3 caracteres');
        }
        
        if (trimmedDescription.length > 500) {
            errors.push('Descrição não pode exceder 500 caracteres');
        }
        
        // Verificar caracteres especiais problemáticos
        const invalidChars = /[<>{}]/;
        if (invalidChars.test(trimmedDescription)) {
            errors.push('Descrição contém caracteres inválidos');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valida array de lançamentos
     */
    static validateEntries(entries) {
        const errors = [];
        const warnings = [];
        
        if (!Array.isArray(entries)) {
            errors.push('Lançamentos devem ser um array');
            return { valid: false, errors, warnings };
        }
        
        if (entries.length < 2) {
            errors.push('Uma transação deve ter pelo menos 2 lançamentos');
            return { valid: false, errors, warnings };
        }
        
        if (entries.length > 20) {
            warnings.push('Transação com muitos lançamentos (mais de 20)');
        }
        
        // Validar cada lançamento individualmente
        entries.forEach((entry, index) => {
            const entryValidation = this.validateEntry(entry, index);
            if (!entryValidation.valid) {
                errors.push(...entryValidation.errors.map(err => `Lançamento ${index + 1}: ${err}`));
            }
            warnings.push(...entryValidation.warnings.map(warn => `Lançamento ${index + 1}: ${warn}`));
        });
        
        // Verificar contas duplicadas
        const accountCodes = entries.map(entry => entry.accountCode);
        const duplicates = accountCodes.filter((code, index) => accountCodes.indexOf(code) !== index);
        
        if (duplicates.length > 0) {
            errors.push(`Contas duplicadas nos lançamentos: ${duplicates.join(', ')}`);
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
    
    /**
     * Valida um lançamento individual
     */
    static validateEntry(entry, index = 0) {
        const errors = [];
        const warnings = [];
        
        if (!entry || typeof entry !== 'object') {
            errors.push('Lançamento inválido');
            return { valid: false, errors, warnings };
        }
        
        // Validar código da conta
        if (!entry.accountCode || typeof entry.accountCode !== 'string') {
            errors.push('Código da conta é obrigatório');
        } else {
            const accountValidation = this.validateAccountCode(entry.accountCode);
            if (!accountValidation.valid) {
                errors.push(...accountValidation.errors);
            }
        }
        
        // Validar valores
        const debitAmount = parseFloat(entry.debitAmount) || 0;
        const creditAmount = parseFloat(entry.creditAmount) || 0;
        
        if (debitAmount < 0 || creditAmount < 0) {
            errors.push('Valores não podem ser negativos');
        }
        
        if (debitAmount > 0 && creditAmount > 0) {
            errors.push('Um lançamento não pode ter débito e crédito simultaneamente');
        }
        
        if (debitAmount === 0 && creditAmount === 0) {
            errors.push('Um lançamento deve ter valor de débito ou crédito');
        }
        
        // Verificar valores muito altos
        const maxValue = 999999999.99;
        if (debitAmount > maxValue || creditAmount > maxValue) {
            errors.push('Valor excede o limite máximo permitido');
        }
        
        // Verificar valores muito baixos
        const minValue = 0.01;
        if ((debitAmount > 0 && debitAmount < minValue) || 
            (creditAmount > 0 && creditAmount < minValue)) {
            warnings.push('Valor muito baixo (menor que R$ 0,01)');
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
    
    /**
     * Valida código de conta contábil
     */
    static validateAccountCode(code) {
        const errors = [];
        
        if (!code || typeof code !== 'string') {
            errors.push('Código da conta é obrigatório');
            return { valid: false, errors };
        }
        
        // Padrão: números separados por pontos (ex: 1.1.01.001)
        const pattern = /^(\d+)(\.\d+)*$/;
        if (!pattern.test(code)) {
            errors.push('Código da conta deve seguir o padrão hierárquico (ex: 1.1.01.001)');
        }
        
        // Verificar se não começa com zero
        if (code.startsWith('0')) {
            errors.push('Código da conta não pode começar com zero');
        }
        
        // Verificar comprimento
        if (code.length > 20) {
            errors.push('Código da conta muito longo (máximo 20 caracteres)');
        }
        
        // Verificar níveis hierárquicos
        const levels = code.split('.');
        if (levels.length > 6) {
            errors.push('Código da conta tem muitos níveis hierárquicos (máximo 6)');
        }
        
        // Verificar se cada nível tem pelo menos 1 dígito
        levels.forEach((level, index) => {
            if (level.length === 0) {
                errors.push(`Nível ${index + 1} do código está vazio`);
            }
        });
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valida partidas dobradas
     */
    static validateDoubleEntry(transaction) {
        const errors = [];
        
        if (!transaction.entries || !Array.isArray(transaction.entries)) {
            errors.push('Lançamentos não encontrados');
            return { valid: false, errors };
        }
        
        const totalDebit = transaction.entries.reduce((sum, entry) => {
            return sum + (parseFloat(entry.debitAmount) || 0);
        }, 0);
        
        const totalCredit = transaction.entries.reduce((sum, entry) => {
            return sum + (parseFloat(entry.creditAmount) || 0);
        }, 0);
        
        // Tolerância para arredondamento (1 centavo)
        const tolerance = 0.01;
        const difference = Math.abs(totalDebit - totalCredit);
        
        if (difference > tolerance) {
            errors.push(`Partidas dobradas não balanceadas. Diferença: R$ ${difference.toFixed(2)}`);
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valida regras de negócio específicas
     */
    static validateBusinessRules(transaction) {
        const errors = [];
        const warnings = [];
        
        // Verificar se há pelo menos um débito e um crédito
        const hasDebit = transaction.entries.some(entry => (parseFloat(entry.debitAmount) || 0) > 0);
        const hasCredit = transaction.entries.some(entry => (parseFloat(entry.creditAmount) || 0) > 0);
        
        if (!hasDebit) {
            errors.push('Transação deve ter pelo menos um lançamento a débito');
        }
        
        if (!hasCredit) {
            errors.push('Transação deve ter pelo menos um lançamento a crédito');
        }
        
        // Verificar valores suspeitos (muito altos)
        const totalValue = Math.max(
            transaction.entries.reduce((sum, entry) => sum + (parseFloat(entry.debitAmount) || 0), 0),
            transaction.entries.reduce((sum, entry) => sum + (parseFloat(entry.creditAmount) || 0), 0)
        );
        
        if (totalValue > 1000000) {
            warnings.push('Transação com valor muito alto (acima de R$ 1.000.000)');
        }
        
        // Verificar padrões suspeitos
        if (transaction.entries.length === 2) {
            const [entry1, entry2] = transaction.entries;
            const value1 = (parseFloat(entry1.debitAmount) || 0) + (parseFloat(entry1.creditAmount) || 0);
            const value2 = (parseFloat(entry2.debitAmount) || 0) + (parseFloat(entry2.creditAmount) || 0);
            
            if (Math.abs(value1 - value2) > 0.01) {
                errors.push('Em transações simples, os valores devem ser iguais');
            }
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
    
    /**
     * Valida dados de uma conta
     */
    static validateAccount(account) {
        const errors = [];
        const warnings = [];
        
        if (!account || typeof account !== 'object') {
            errors.push('Dados da conta inválidos');
            return { valid: false, errors, warnings };
        }
        
        // Validar código
        const codeValidation = this.validateAccountCode(account.code);
        if (!codeValidation.valid) {
            errors.push(...codeValidation.errors);
        }
        
        // Validar nome
        if (!account.name || typeof account.name !== 'string' || account.name.trim().length === 0) {
            errors.push('Nome da conta é obrigatório');
        } else if (account.name.trim().length < 3) {
            errors.push('Nome da conta deve ter pelo menos 3 caracteres');
        } else if (account.name.length > 100) {
            errors.push('Nome da conta não pode exceder 100 caracteres');
        }
        
        // Validar tipo
        const validTypes = ['ATIVO', 'PASSIVO', 'PL', 'RECEITA', 'DESPESA'];
        if (!validTypes.includes(account.type)) {
            errors.push('Tipo de conta inválido. Use: ATIVO, PASSIVO, PL, RECEITA, DESPESA');
        }
        
        // Validar saldo (se presente)
        if (account.balance !== undefined) {
            const balance = parseFloat(account.balance);
            if (isNaN(balance)) {
                errors.push('Saldo da conta deve ser numérico');
            } else if (Math.abs(balance) > 999999999.99) {
                errors.push('Saldo da conta excede o limite máximo');
            }
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
    
    /**
     * Valida período contábil
     */
    static validatePeriod(period) {
        const errors = [];
        const warnings = [];
        
        if (!period || typeof period !== 'object') {
            errors.push('Período inválido');
            return { valid: false, errors, warnings };
        }
        
        const startDate = new Date(period.startDate);
        const endDate = new Date(period.endDate);
        
        if (isNaN(startDate.getTime())) {
            errors.push('Data inicial inválida');
        }
        
        if (isNaN(endDate.getTime())) {
            errors.push('Data final inválida');
        }
        
        if (startDate >= endDate) {
            errors.push('Data inicial deve ser anterior à data final');
        }
        
        // Verificar se o período não é muito longo (mais de 5 anos)
        const diffYears = (endDate - startDate) / (1000 * 60 * 60 * 24 * 365);
        if (diffYears > 5) {
            warnings.push('Período muito longo (mais de 5 anos)');
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
    
    /**
     * Valida dados da empresa
     */
    static validateCompany(company) {
        const errors = [];
        const warnings = [];
        
        if (!company || typeof company !== 'object') {
            errors.push('Dados da empresa inválidos');
            return { valid: false, errors, warnings };
        }
        
        // Validar nome/razão social
        if (!company.name || typeof company.name !== 'string' || company.name.trim().length === 0) {
            errors.push('Razão social é obrigatória');
        } else if (company.name.trim().length < 3) {
            errors.push('Razão social deve ter pelo menos 3 caracteres');
        }
        
        // Validar CNPJ (se fornecido)
        if (company.cnpj) {
            const cnpjValidation = this.validateCNPJ(company.cnpj);
            if (!cnpjValidation.valid) {
                errors.push(...cnpjValidation.errors);
            }
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
    
    /**
     * Valida CNPJ
     */
    static validateCNPJ(cnpj) {
        const errors = [];
        
        if (!cnpj || typeof cnpj !== 'string') {
            errors.push('CNPJ é obrigatório');
            return { valid: false, errors };
        }
        
        // Remover formatação
        const cleanCNPJ = cnpj.replace(/[^\d]/g, '');
        
        if (cleanCNPJ.length !== 14) {
            errors.push('CNPJ deve ter 14 dígitos');
            return { valid: false, errors };
        }
        
        // Verificar se não são todos os dígitos iguais
        if (/^(\d)\1{13}$/.test(cleanCNPJ)) {
            errors.push('CNPJ inválido');
            return { valid: false, errors };
        }
        
        // Validar dígitos verificadores
        let sum = 0;
        let weight = 2;
        
        // Primeiro dígito verificador
        for (let i = 11; i >= 0; i--) {
            sum += parseInt(cleanCNPJ.charAt(i)) * weight;
            weight = weight === 9 ? 2 : weight + 1;
        }
        
        let digit = sum % 11 < 2 ? 0 : 11 - (sum % 11);
        if (digit !== parseInt(cleanCNPJ.charAt(12))) {
            errors.push('CNPJ inválido');
            return { valid: false, errors };
        }
        
        // Segundo dígito verificador
        sum = 0;
        weight = 2;
        
        for (let i = 12; i >= 0; i--) {
            sum += parseInt(cleanCNPJ.charAt(i)) * weight;
            weight = weight === 9 ? 2 : weight + 1;
        }
        
        digit = sum % 11 < 2 ? 0 : 11 - (sum % 11);
        if (digit !== parseInt(cleanCNPJ.charAt(13))) {
            errors.push('CNPJ inválido');
            return { valid: false, errors };
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Valida integridade geral do sistema
     */
    static validateSystemIntegrity(chartOfAccounts, transactions) {
        const errors = [];
        const warnings = [];
        
        try {
            // Verificar se todas as contas usadas nas transações existem
            const usedAccounts = new Set();
            transactions.forEach(transaction => {
                transaction.entries.forEach(entry => {
                    usedAccounts.add(entry.accountCode);
                });
            });
            
            usedAccounts.forEach(accountCode => {
                if (!chartOfAccounts.hasAccount(accountCode)) {
                    errors.push(`Conta ${accountCode} usada em transações mas não existe no plano de contas`);
                }
            });
            
            // Verificar consistência de saldos
            const calculatedBalances = new Map();
            transactions.forEach(transaction => {
                transaction.entries.forEach(entry => {
                    const currentBalance = calculatedBalances.get(entry.accountCode) || 0;
                    const account = chartOfAccounts.getAccount(entry.accountCode);
                    
                    if (account) {
                        let balanceChange = 0;
                        if (entry.debitAmount > 0) {
                            balanceChange = ['ATIVO', 'DESPESA'].includes(account.type) ? 
                                entry.debitAmount : -entry.debitAmount;
                        } else {
                            balanceChange = ['PASSIVO', 'PL', 'RECEITA'].includes(account.type) ? 
                                entry.creditAmount : -entry.creditAmount;
                        }
                        
                        calculatedBalances.set(entry.accountCode, currentBalance + balanceChange);
                    }
                });
            });
            
            // Comparar saldos calculados com saldos armazenados
            calculatedBalances.forEach((calculatedBalance, accountCode) => {
                const account = chartOfAccounts.getAccount(accountCode);
                if (account && Math.abs(account.balance - calculatedBalance) > 0.01) {
                    warnings.push(`Saldo da conta ${accountCode} inconsistente. ` +
                        `Armazenado: ${account.balance}, Calculado: ${calculatedBalance}`);
                }
            });
            
        } catch (error) {
            errors.push(`Erro na validação de integridade: ${error.message}`);
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
}