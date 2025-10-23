/**
 * Testes unitários para a classe ChartOfAccounts
 * Testa estrutura hierárquica, validações e operações do plano de contas
 */
class ChartOfAccountsTest {
    static run() {
        const framework = new TestFramework();
        
        // Testes de inicialização
        framework.test('Deve inicializar com plano de contas padrão', () => {
            const chart = new ChartOfAccounts();
            const accounts = chart.getAllAccounts();
            
            Assert.true(accounts.length > 0);
            Assert.true(chart.hasAccount('1')); // ATIVO
            Assert.true(chart.hasAccount('2')); // PASSIVO
            Assert.true(chart.hasAccount('3')); // PATRIMÔNIO LÍQUIDO
            Assert.true(chart.hasAccount('4')); // RECEITAS
            Assert.true(chart.hasAccount('5')); // DESPESAS
        });
        
        framework.test('Deve ter contas básicas do plano padrão', () => {
            const chart = new ChartOfAccounts();
            
            // Verificar algumas contas essenciais
            Assert.true(chart.hasAccount('1.1.01.001')); // Caixa
            Assert.true(chart.hasAccount('1.1.01.002')); // Bancos
            Assert.true(chart.hasAccount('2.1.01.001')); // Fornecedores
            Assert.true(chart.hasAccount('3.1.01.001')); // Capital Social
            Assert.true(chart.hasAccount('4.1.01.001')); // Vendas
            Assert.true(chart.hasAccount('5.2.01.001')); // Salários
        });
        
        // Testes de adição de contas
        framework.test('Deve adicionar nova conta válida', () => {
            const chart = new ChartOfAccounts();
            const account = chart.addAccount('1.1.01.010', 'Nova Conta', 'ATIVO', '1.1.01');
            
            Assert.instanceOf(account, Account);
            Assert.true(chart.hasAccount('1.1.01.010'));
            Assert.equal(chart.getAccount('1.1.01.010').name, 'Nova Conta');
        });
        
        framework.test('Deve rejeitar conta com código duplicado', () => {
            const chart = new ChartOfAccounts();
            
            Assert.throws(() => {
                chart.addAccount('1.1.01.001', 'Conta Duplicada', 'ATIVO');
            }, 'Conta 1.1.01.001 já existe');
        });
        
        framework.test('Deve rejeitar conta com pai inexistente', () => {
            const chart = new ChartOfAccounts();
            
            Assert.throws(() => {
                chart.addAccount('9.9.99.999', 'Conta Órfã', 'ATIVO', '9.9.99');
            }, 'Conta pai 9.9.99 não existe');
        });
        
        // Testes de remoção de contas
        framework.test('Deve remover conta sem saldo e sem filhas', () => {
            const chart = new ChartOfAccounts();
            chart.addAccount('1.1.01.010', 'Conta Temporária', 'ATIVO', '1.1.01');
            
            Assert.true(chart.removeAccount('1.1.01.010'));
            Assert.false(chart.hasAccount('1.1.01.010'));
        });
        
        framework.test('Deve rejeitar remoção de conta inexistente', () => {
            const chart = new ChartOfAccounts();
            
            Assert.throws(() => {
                chart.removeAccount('9.9.99.999');
            }, 'Conta 9.9.99.999 não encontrada');
        });
        
        framework.test('Deve rejeitar remoção de conta com saldo', () => {
            const chart = new ChartOfAccounts();
            const account = chart.getAccount('1.1.01.001');
            account.setBalance(1000);
            
            Assert.throws(() => {
                chart.removeAccount('1.1.01.001');
            }, 'Não é possível remover conta 1.1.01.001 com saldo');
        });
        
        framework.test('Deve rejeitar remoção de conta com filhas', () => {
            const chart = new ChartOfAccounts();
            
            Assert.throws(() => {
                chart.removeAccount('1.1.01'); // Tem contas filhas
            }, 'Não é possível remover conta 1.1.01 que possui contas filhas');
        });
        
        // Testes de consulta
        framework.test('Deve retornar conta por código', () => {
            const chart = new ChartOfAccounts();
            const account = chart.getAccount('1.1.01.001');
            
            Assert.instanceOf(account, Account);
            Assert.equal(account.code, '1.1.01.001');
            Assert.equal(account.name, 'Caixa');
        });
        
        framework.test('Deve retornar null para conta inexistente', () => {
            const chart = new ChartOfAccounts();
            const account = chart.getAccount('9.9.99.999');
            
            Assert.equal(account, undefined);
        });
        
        framework.test('Deve retornar contas por tipo', () => {
            const chart = new ChartOfAccounts();
            const ativoAccounts = chart.getAccountsByType('ATIVO');
            const passivoAccounts = chart.getAccountsByType('PASSIVO');
            
            Assert.true(ativoAccounts.length > 0);
            Assert.true(passivoAccounts.length > 0);
            
            // Verificar se todas são do tipo correto
            ativoAccounts.forEach(account => {
                Assert.equal(account.type, 'ATIVO');
            });
        });
        
        framework.test('Deve retornar contas filhas', () => {
            const chart = new ChartOfAccounts();
            const childAccounts = chart.getChildAccounts('1.1.01');
            
            Assert.true(childAccounts.length > 0);
            childAccounts.forEach(account => {
                Assert.equal(account.parentCode, '1.1.01');
            });
        });
        
        framework.test('Deve retornar contas analíticas', () => {
            const chart = new ChartOfAccounts();
            const analyticAccounts = chart.getAnalyticAccounts();
            
            Assert.true(analyticAccounts.length > 0);
            analyticAccounts.forEach(account => {
                Assert.true(account.isAnalytic());
            });
        });
        
        framework.test('Deve retornar contas sintéticas', () => {
            const chart = new ChartOfAccounts();
            const syntheticAccounts = chart.getSyntheticAccounts();
            
            Assert.true(syntheticAccounts.length > 0);
            syntheticAccounts.forEach(account => {
                Assert.true(account.isSynthetic());
            });
        });
        
        // Testes de busca
        framework.test('Deve buscar contas por código', () => {
            const chart = new ChartOfAccounts();
            const results = chart.searchAccounts('1.1.01');
            
            Assert.true(results.length > 0);
            results.forEach(account => {
                Assert.true(account.code.includes('1.1.01'));
            });
        });
        
        framework.test('Deve buscar contas por nome', () => {
            const chart = new ChartOfAccounts();
            const results = chart.searchAccounts('caixa');
            
            Assert.true(results.length > 0);
            results.forEach(account => {
                Assert.true(account.name.toLowerCase().includes('caixa'));
            });
        });
        
        framework.test('Deve retornar array vazio para busca sem resultados', () => {
            const chart = new ChartOfAccounts();
            const results = chart.searchAccounts('inexistente');
            
            Assert.equal(results.length, 0);
        });
        
        // Testes de estrutura hierárquica
        framework.test('Deve retornar estrutura hierárquica', () => {
            const chart = new ChartOfAccounts();
            const structure = chart.getHierarchicalStructure();
            
            Assert.true(Array.isArray(structure));
            Assert.true(structure.length > 0);
            
            // Verificar se tem estrutura hierárquica
            const ativo = structure.find(item => item.code === '1');
            Assert.true(ativo !== undefined);
            Assert.true(Array.isArray(ativo.children));
            Assert.true(ativo.children.length > 0);
        });
        
        // Testes de cálculos
        framework.test('Deve calcular total por tipo', () => {
            const chart = new ChartOfAccounts();
            
            // Definir alguns saldos
            chart.getAccount('1.1.01.001').setBalance(1000); // Caixa
            chart.getAccount('1.1.01.002').setBalance(2000); // Bancos
            chart.getAccount('2.1.01.001').setBalance(500);  // Fornecedores
            
            const totalAtivo = chart.getTotalByType('ATIVO');
            const totalPassivo = chart.getTotalByType('PASSIVO');
            
            Assert.equal(totalAtivo, 3000);
            Assert.equal(totalPassivo, 500);
        });
        
        // Testes de validação de integridade
        framework.test('Deve validar integridade do plano padrão', () => {
            const chart = new ChartOfAccounts();
            const errors = chart.validateIntegrity();
            
            Assert.equal(errors.length, 0);
        });
        
        framework.test('Deve detectar conta pai inexistente', () => {
            const chart = new ChartOfAccounts();
            
            // Adicionar conta com pai inexistente forçadamente
            const invalidAccount = new Account('9.9.99.001', 'Conta Inválida', 'ATIVO', '9.9.99');
            chart.accounts.set('9.9.99.001', invalidAccount);
            
            const errors = chart.validateIntegrity();
            Assert.true(errors.length > 0);
            Assert.true(errors[0].includes('conta pai 9.9.99 não existe'));
        });
        
        // Testes de serialização/deserialização
        framework.test('Deve serializar plano de contas para JSON', () => {
            const chart = new ChartOfAccounts();
            const json = chart.toJSON();
            
            Assert.true(typeof json === 'object');
            Assert.hasProperty(json, '1');
            Assert.hasProperty(json, '1.1.01.001');
            Assert.equal(json['1.1.01.001'].name, 'Caixa');
        });
        
        framework.test('Deve deserializar plano de contas de JSON', () => {
            const originalChart = new ChartOfAccounts();
            const json = originalChart.toJSON();
            
            const newChart = ChartOfAccounts.fromJSON(json);
            Assert.true(newChart.hasAccount('1'));
            Assert.true(newChart.hasAccount('1.1.01.001'));
            Assert.equal(newChart.getAccount('1.1.01.001').name, 'Caixa');
        });
        
        // Testes de resumo
        framework.test('Deve gerar resumo do plano de contas', () => {
            const chart = new ChartOfAccounts();
            const summary = chart.getSummary();
            
            Assert.hasProperty(summary, 'totalAccounts');
            Assert.hasProperty(summary, 'activeAccounts');
            Assert.hasProperty(summary, 'analyticAccounts');
            Assert.hasProperty(summary, 'syntheticAccounts');
            Assert.hasProperty(summary, 'accountsByType');
            
            Assert.true(summary.totalAccounts > 0);
            Assert.true(summary.activeAccounts > 0);
            Assert.true(summary.analyticAccounts > 0);
            Assert.true(summary.syntheticAccounts > 0);
            
            Assert.hasProperty(summary.accountsByType, 'ATIVO');
            Assert.hasProperty(summary.accountsByType, 'PASSIVO');
            Assert.hasProperty(summary.accountsByType, 'PL');
            Assert.hasProperty(summary.accountsByType, 'RECEITA');
            Assert.hasProperty(summary.accountsByType, 'DESPESA');
        });
        
        // Testes de casos específicos do plano brasileiro
        framework.test('Deve ter estrutura conforme padrão brasileiro', () => {
            const chart = new ChartOfAccounts();
            
            // Verificar grupos principais
            Assert.equal(chart.getAccount('1').name, 'ATIVO');
            Assert.equal(chart.getAccount('1.1').name, 'ATIVO CIRCULANTE');
            Assert.equal(chart.getAccount('1.2').name, 'ATIVO NÃO CIRCULANTE');
            Assert.equal(chart.getAccount('2').name, 'PASSIVO');
            Assert.equal(chart.getAccount('2.1').name, 'PASSIVO CIRCULANTE');
            Assert.equal(chart.getAccount('2.2').name, 'PASSIVO NÃO CIRCULANTE');
            Assert.equal(chart.getAccount('3').name, 'PATRIMÔNIO LÍQUIDO');
        });
        
        framework.test('Deve ter contas de depreciação com sinal negativo', () => {
            const chart = new ChartOfAccounts();
            const depreciacaoAccount = chart.getAccount('1.2.03.006');
            
            Assert.true(depreciacaoAccount.name.includes('(-)'));
            Assert.equal(depreciacaoAccount.type, 'ATIVO');
        });
        
        framework.test('Deve ter contas de dedução de receita com sinal negativo', () => {
            const chart = new ChartOfAccounts();
            const deducaoAccount = chart.getAccount('4.1.02.001');
            
            Assert.true(deducaoAccount.name.includes('(-)'));
            Assert.equal(deducaoAccount.type, 'RECEITA');
        });
        
        return framework.run();
    }
}