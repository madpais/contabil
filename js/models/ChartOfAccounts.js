/**
 * Classe ChartOfAccounts - Gerencia o plano de contas
 * Implementa estrutura hierárquica conforme padrões contábeis brasileiros
 */
class ChartOfAccounts {
    constructor() {
        this.accounts = new Map();
        this.initializeDefaultAccounts();
    }
    
    /**
     * Inicializa plano de contas padrão conforme legislação brasileira
     */
    initializeDefaultAccounts() {
        const defaultAccounts = [
            // ATIVO
            { code: '1', name: 'ATIVO', type: 'ATIVO' },
            { code: '1.1', name: 'ATIVO CIRCULANTE', type: 'ATIVO', parent: '1' },
            { code: '1.1.01', name: 'Disponível', type: 'ATIVO', parent: '1.1' },
            { code: '1.1.01.001', name: 'Caixa', type: 'ATIVO', parent: '1.1.01' },
            { code: '1.1.01.002', name: 'Bancos Conta Movimento', type: 'ATIVO', parent: '1.1.01' },
            { code: '1.1.01.003', name: 'Aplicações Financeiras', type: 'ATIVO', parent: '1.1.01' },
            
            { code: '1.1.02', name: 'Realizável a Curto Prazo', type: 'ATIVO', parent: '1.1' },
            { code: '1.1.02.001', name: 'Duplicatas a Receber', type: 'ATIVO', parent: '1.1.02' },
            { code: '1.1.02.002', name: 'Provisão para Devedores Duvidosos', type: 'ATIVO', parent: '1.1.02' },
            { code: '1.1.02.003', name: 'Adiantamentos a Fornecedores', type: 'ATIVO', parent: '1.1.02' },
            { code: '1.1.02.004', name: 'Impostos a Recuperar', type: 'ATIVO', parent: '1.1.02' },
            
            { code: '1.1.03', name: 'Estoques', type: 'ATIVO', parent: '1.1' },
            { code: '1.1.03.001', name: 'Mercadorias para Revenda', type: 'ATIVO', parent: '1.1.03' },
            { code: '1.1.03.002', name: 'Matérias-Primas', type: 'ATIVO', parent: '1.1.03' },
            { code: '1.1.03.003', name: 'Produtos Acabados', type: 'ATIVO', parent: '1.1.03' },
            
            { code: '1.2', name: 'ATIVO NÃO CIRCULANTE', type: 'ATIVO', parent: '1' },
            { code: '1.2.01', name: 'Realizável a Longo Prazo', type: 'ATIVO', parent: '1.2' },
            { code: '1.2.01.001', name: 'Duplicatas a Receber LP', type: 'ATIVO', parent: '1.2.01' },
            { code: '1.2.01.002', name: 'Empréstimos a Coligadas', type: 'ATIVO', parent: '1.2.01' },
            
            { code: '1.2.02', name: 'Investimentos', type: 'ATIVO', parent: '1.2' },
            { code: '1.2.02.001', name: 'Participações Societárias', type: 'ATIVO', parent: '1.2.02' },
            { code: '1.2.02.002', name: 'Imóveis para Renda', type: 'ATIVO', parent: '1.2.02' },
            
            { code: '1.2.03', name: 'Imobilizado', type: 'ATIVO', parent: '1.2' },
            { code: '1.2.03.001', name: 'Terrenos', type: 'ATIVO', parent: '1.2.03' },
            { code: '1.2.03.002', name: 'Edifícios', type: 'ATIVO', parent: '1.2.03' },
            { code: '1.2.03.003', name: 'Móveis e Utensílios', type: 'ATIVO', parent: '1.2.03' },
            { code: '1.2.03.004', name: 'Veículos', type: 'ATIVO', parent: '1.2.03' },
            { code: '1.2.03.005', name: 'Equipamentos de Informática', type: 'ATIVO', parent: '1.2.03' },
            { code: '1.2.03.006', name: '(-) Depreciação Acumulada', type: 'ATIVO', parent: '1.2.03' },
            
            { code: '1.2.04', name: 'Intangível', type: 'ATIVO', parent: '1.2' },
            { code: '1.2.04.001', name: 'Marcas e Patentes', type: 'ATIVO', parent: '1.2.04' },
            { code: '1.2.04.002', name: 'Software', type: 'ATIVO', parent: '1.2.04' },
            { code: '1.2.04.003', name: '(-) Amortização Acumulada', type: 'ATIVO', parent: '1.2.04' },
            
            // PASSIVO
            { code: '2', name: 'PASSIVO', type: 'PASSIVO' },
            { code: '2.1', name: 'PASSIVO CIRCULANTE', type: 'PASSIVO', parent: '2' },
            { code: '2.1.01', name: 'Fornecedores', type: 'PASSIVO', parent: '2.1' },
            { code: '2.1.01.001', name: 'Fornecedores Nacionais', type: 'PASSIVO', parent: '2.1.01' },
            { code: '2.1.01.002', name: 'Fornecedores Estrangeiros', type: 'PASSIVO', parent: '2.1.01' },
            
            { code: '2.1.02', name: 'Obrigações Trabalhistas', type: 'PASSIVO', parent: '2.1' },
            { code: '2.1.02.001', name: 'Salários a Pagar', type: 'PASSIVO', parent: '2.1.02' },
            { code: '2.1.02.002', name: 'Encargos Sociais a Recolher', type: 'PASSIVO', parent: '2.1.02' },
            { code: '2.1.02.003', name: 'FGTS a Recolher', type: 'PASSIVO', parent: '2.1.02' },
            
            { code: '2.1.03', name: 'Obrigações Tributárias', type: 'PASSIVO', parent: '2.1' },
            { code: '2.1.03.001', name: 'ICMS a Recolher', type: 'PASSIVO', parent: '2.1.03' },
            { code: '2.1.03.002', name: 'IPI a Recolher', type: 'PASSIVO', parent: '2.1.03' },
            { code: '2.1.03.003', name: 'Imposto de Renda a Recolher', type: 'PASSIVO', parent: '2.1.03' },
            { code: '2.1.03.004', name: 'Contribuição Social a Recolher', type: 'PASSIVO', parent: '2.1.03' },
            
            { code: '2.1.04', name: 'Empréstimos e Financiamentos CP', type: 'PASSIVO', parent: '2.1' },
            { code: '2.1.04.001', name: 'Empréstimos Bancários', type: 'PASSIVO', parent: '2.1.04' },
            { code: '2.1.04.002', name: 'Financiamentos', type: 'PASSIVO', parent: '2.1.04' },
            
            { code: '2.2', name: 'PASSIVO NÃO CIRCULANTE', type: 'PASSIVO', parent: '2' },
            { code: '2.2.01', name: 'Empréstimos e Financiamentos LP', type: 'PASSIVO', parent: '2.2' },
            { code: '2.2.01.001', name: 'Empréstimos Bancários LP', type: 'PASSIVO', parent: '2.2.01' },
            { code: '2.2.01.002', name: 'Financiamentos LP', type: 'PASSIVO', parent: '2.2.01' },
            
            // PATRIMÔNIO LÍQUIDO
            { code: '3', name: 'PATRIMÔNIO LÍQUIDO', type: 'PL' },
            { code: '3.1', name: 'Capital Social', type: 'PL', parent: '3' },
            { code: '3.1.01', name: 'Capital Social Subscrito', type: 'PL', parent: '3.1' },
            { code: '3.1.01.001', name: 'Capital Social', type: 'PL', parent: '3.1.01' },
            { code: '3.1.01.002', name: '(-) Capital a Integralizar', type: 'PL', parent: '3.1.01' },
            
            { code: '3.2', name: 'Reservas', type: 'PL', parent: '3' },
            { code: '3.2.01', name: 'Reservas de Capital', type: 'PL', parent: '3.2' },
            { code: '3.2.02', name: 'Reservas de Lucros', type: 'PL', parent: '3.2' },
            
            { code: '3.3', name: 'Lucros ou Prejuízos Acumulados', type: 'PL', parent: '3' },
            { code: '3.3.01', name: 'Lucros Acumulados', type: 'PL', parent: '3.3' },
            { code: '3.3.01.001', name: 'Lucros Acumulados', type: 'PL', parent: '3.3.01' },
            
            // RECEITAS
            { code: '4', name: 'RECEITAS', type: 'RECEITA' },
            { code: '4.1', name: 'Receitas Operacionais', type: 'RECEITA', parent: '4' },
            { code: '4.1.01', name: 'Receita Bruta de Vendas', type: 'RECEITA', parent: '4.1' },
            { code: '4.1.01.001', name: 'Vendas de Mercadorias', type: 'RECEITA', parent: '4.1.01' },
            { code: '4.1.01.002', name: 'Vendas de Produtos', type: 'RECEITA', parent: '4.1.01' },
            { code: '4.1.01.003', name: 'Prestação de Serviços', type: 'RECEITA', parent: '4.1.01' },
            
            { code: '4.1.02', name: 'Deduções da Receita Bruta', type: 'RECEITA', parent: '4.1' },
            { code: '4.1.02.001', name: '(-) Devoluções de Vendas', type: 'RECEITA', parent: '4.1.02' },
            { code: '4.1.02.002', name: '(-) Abatimentos', type: 'RECEITA', parent: '4.1.02' },
            { code: '4.1.02.003', name: '(-) Impostos sobre Vendas', type: 'RECEITA', parent: '4.1.02' },
            
            { code: '4.2', name: 'Outras Receitas Operacionais', type: 'RECEITA', parent: '4' },
            { code: '4.2.01', name: 'Receitas Financeiras', type: 'RECEITA', parent: '4.2' },
            { code: '4.2.01.001', name: 'Juros Ativos', type: 'RECEITA', parent: '4.2.01' },
            { code: '4.2.01.002', name: 'Descontos Obtidos', type: 'RECEITA', parent: '4.2.01' },
            
            // DESPESAS
            { code: '5', name: 'DESPESAS', type: 'DESPESA' },
            { code: '5.1', name: 'Custos dos Produtos Vendidos', type: 'DESPESA', parent: '5' },
            { code: '5.1.01', name: 'Custo das Mercadorias Vendidas', type: 'DESPESA', parent: '5.1' },
            { code: '5.1.01.001', name: 'CMV - Mercadorias', type: 'DESPESA', parent: '5.1.01' },
            
            { code: '5.2', name: 'Despesas Operacionais', type: 'DESPESA', parent: '5' },
            { code: '5.2.01', name: 'Despesas Administrativas', type: 'DESPESA', parent: '5.2' },
            { code: '5.2.01.001', name: 'Salários e Ordenados', type: 'DESPESA', parent: '5.2.01' },
            { code: '5.2.01.002', name: 'Encargos Sociais', type: 'DESPESA', parent: '5.2.01' },
            { code: '5.2.01.003', name: 'Honorários da Diretoria', type: 'DESPESA', parent: '5.2.01' },
            { code: '5.2.01.004', name: 'Aluguéis', type: 'DESPESA', parent: '5.2.01' },
            { code: '5.2.01.005', name: 'Energia Elétrica', type: 'DESPESA', parent: '5.2.01' },
            { code: '5.2.01.006', name: 'Telefone', type: 'DESPESA', parent: '5.2.01' },
            { code: '5.2.01.007', name: 'Material de Escritório', type: 'DESPESA', parent: '5.2.01' },
            { code: '5.2.01.008', name: 'Depreciação', type: 'DESPESA', parent: '5.2.01' },
            
            { code: '5.2.02', name: 'Despesas Comerciais', type: 'DESPESA', parent: '5.2' },
            { code: '5.2.02.001', name: 'Comissões sobre Vendas', type: 'DESPESA', parent: '5.2.02' },
            { code: '5.2.02.002', name: 'Propaganda e Publicidade', type: 'DESPESA', parent: '5.2.02' },
            
            { code: '5.3', name: 'Despesas Financeiras', type: 'DESPESA', parent: '5' },
            { code: '5.3.01', name: 'Juros Passivos', type: 'DESPESA', parent: '5.3' },
            { code: '5.3.01.001', name: 'Juros de Empréstimos', type: 'DESPESA', parent: '5.3.01' },
            { code: '5.3.01.002', name: 'Juros de Financiamentos', type: 'DESPESA', parent: '5.3.01' },
            { code: '5.3.01.003', name: 'Descontos Concedidos', type: 'DESPESA', parent: '5.3.01' }
        ];
        
        defaultAccounts.forEach(accountData => {
            try {
                const account = new Account(
                    accountData.code,
                    accountData.name,
                    accountData.type,
                    accountData.parent
                );
                this.accounts.set(accountData.code, account);
            } catch (error) {
                console.warn(`Erro ao criar conta ${accountData.code}: ${error.message}`);
            }
        });
    }
    
    /**
     * Adiciona uma nova conta ao plano
     */
    addAccount(code, name, type, parentCode = null) {
        if (this.accounts.has(code)) {
            throw new Error(`Conta ${code} já existe`);
        }
        
        if (parentCode && !this.accounts.has(parentCode)) {
            throw new Error(`Conta pai ${parentCode} não existe`);
        }
        
        const account = new Account(code, name, type, parentCode);
        this.accounts.set(code, account);
        return account;
    }
    
    /**
     * Remove uma conta do plano
     */
    removeAccount(code) {
        const account = this.accounts.get(code);
        if (!account) {
            throw new Error(`Conta ${code} não encontrada`);
        }
        
        if (account.balance !== 0) {
            throw new Error(`Não é possível remover conta ${code} com saldo`);
        }
        
        // Verificar se tem contas filhas
        const childAccounts = this.getChildAccounts(code);
        if (childAccounts.length > 0) {
            throw new Error(`Não é possível remover conta ${code} que possui contas filhas`);
        }
        
        this.accounts.delete(code);
        return true;
    }
    
    /**
     * Obtém uma conta pelo código
     */
    getAccount(code) {
        return this.accounts.get(code);
    }
    
    /**
     * Verifica se uma conta existe
     */
    hasAccount(code) {
        return this.accounts.has(code);
    }
    
    /**
     * Retorna todas as contas
     */
    getAllAccounts() {
        return Array.from(this.accounts.values());
    }
    
    /**
     * Retorna contas por tipo
     */
    getAccountsByType(type) {
        return this.getAllAccounts().filter(account => account.type === type);
    }
    
    /**
     * Retorna contas filhas de uma conta pai
     */
    getChildAccounts(parentCode) {
        return this.getAllAccounts().filter(account => account.parentCode === parentCode);
    }
    
    /**
     * Retorna contas analíticas (que podem receber lançamentos)
     */
    getAnalyticAccounts() {
        return this.getAllAccounts().filter(account => account.isAnalytic());
    }
    
    /**
     * Retorna contas sintéticas (que não recebem lançamentos diretos)
     */
    getSyntheticAccounts() {
        return this.getAllAccounts().filter(account => account.isSynthetic());
    }
    
    /**
     * Retorna estrutura hierárquica das contas
     */
    getHierarchicalStructure() {
        const structure = [];
        const rootAccounts = this.getAllAccounts().filter(account => !account.parentCode);
        
        const buildHierarchy = (accounts, level = 0) => {
            return accounts.map(account => ({
                ...account.toJSON(),
                level: level,
                children: buildHierarchy(this.getChildAccounts(account.code), level + 1)
            }));
        };
        
        return buildHierarchy(rootAccounts.sort((a, b) => a.code.localeCompare(b.code)));
    }
    
    /**
     * Busca contas por nome ou código
     */
    searchAccounts(query) {
        const searchTerm = query.toLowerCase();
        return this.getAllAccounts().filter(account => 
            account.code.toLowerCase().includes(searchTerm) ||
            account.name.toLowerCase().includes(searchTerm)
        );
    }
    
    /**
     * Calcula saldo total por tipo de conta
     */
    getTotalByType(type) {
        return this.getAccountsByType(type)
            .reduce((total, account) => total + account.balance, 0);
    }
    
    /**
     * Verifica integridade do plano de contas
     */
    validateIntegrity() {
        const errors = [];
        
        this.getAllAccounts().forEach(account => {
            // Verificar se conta pai existe
            if (account.parentCode && !this.hasAccount(account.parentCode)) {
                errors.push(`Conta ${account.code}: conta pai ${account.parentCode} não existe`);
            }
            
            // Verificar hierarquia
            if (account.parentCode) {
                const parent = this.getAccount(account.parentCode);
                if (parent && account.getLevel() <= parent.getLevel()) {
                    errors.push(`Conta ${account.code}: nível hierárquico inválido`);
                }
            }
        });
        
        return errors;
    }
    
    /**
     * Exporta plano de contas para JSON
     */
    toJSON() {
        const accounts = {};
        this.accounts.forEach((account, code) => {
            accounts[code] = account.toJSON();
        });
        return accounts;
    }
    
    /**
     * Importa plano de contas de JSON
     */
    static fromJSON(json) {
        const chart = new ChartOfAccounts();
        chart.accounts.clear();
        
        Object.entries(json).forEach(([code, accountData]) => {
            try {
                const account = Account.fromJSON(accountData);
                chart.accounts.set(code, account);
            } catch (error) {
                console.warn(`Erro ao importar conta ${code}: ${error.message}`);
            }
        });
        
        return chart;
    }
    
    /**
     * Retorna resumo do plano de contas
     */
    getSummary() {
        const accounts = this.getAllAccounts();
        return {
            totalAccounts: accounts.length,
            activeAccounts: accounts.filter(a => a.isActive).length,
            analyticAccounts: accounts.filter(a => a.isAnalytic()).length,
            syntheticAccounts: accounts.filter(a => a.isSynthetic()).length,
            accountsByType: {
                ATIVO: this.getAccountsByType('ATIVO').length,
                PASSIVO: this.getAccountsByType('PASSIVO').length,
                PL: this.getAccountsByType('PL').length,
                RECEITA: this.getAccountsByType('RECEITA').length,
                DESPESA: this.getAccountsByType('DESPESA').length
            }
        };
    }
}