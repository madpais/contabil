/**
 * Testes unitários para a classe Account
 * Testa validação de partidas dobradas, cálculos de saldos e serialização
 */
class AccountTest {
    static run() {
        const framework = new TestFramework();
        
        // Testes de construção e validação
        framework.test('Deve criar conta válida com parâmetros corretos', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            Assert.equal(account.code, '1.1.01.001');
            Assert.equal(account.name, 'Caixa');
            Assert.equal(account.type, 'ATIVO');
            Assert.equal(account.balance, 0);
            Assert.true(account.isActive);
        });
        
        framework.test('Deve rejeitar código de conta inválido', () => {
            Assert.throws(() => {
                new Account('abc', 'Conta Inválida', 'ATIVO');
            }, 'Código da conta deve seguir o padrão hierárquico');
        });
        
        framework.test('Deve rejeitar tipo de conta inválido', () => {
            Assert.throws(() => {
                new Account('1.1.01.001', 'Caixa', 'TIPO_INVALIDO');
            }, 'Tipo de conta inválido');
        });
        
        framework.test('Deve rejeitar nome vazio', () => {
            Assert.throws(() => {
                new Account('1.1.01.001', '', 'ATIVO');
            }, 'Nome da conta é obrigatório');
        });
        
        framework.test('Deve rejeitar código vazio', () => {
            Assert.throws(() => {
                new Account('', 'Caixa', 'ATIVO');
            }, 'Código da conta é obrigatório');
        });
        
        // Testes de validação de código
        framework.test('Deve validar códigos hierárquicos corretos', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            Assert.true(account.isValidAccountCode('1'));
            Assert.true(account.isValidAccountCode('1.1'));
            Assert.true(account.isValidAccountCode('1.1.01'));
            Assert.true(account.isValidAccountCode('1.1.01.001'));
            Assert.true(account.isValidAccountCode('2.3.05.010'));
        });
        
        framework.test('Deve rejeitar códigos hierárquicos incorretos', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            Assert.false(account.isValidAccountCode('abc'));
            Assert.false(account.isValidAccountCode('1.'));
            Assert.false(account.isValidAccountCode('.1'));
            Assert.false(account.isValidAccountCode('1..1'));
            Assert.false(account.isValidAccountCode('1.1.'));
        });
        
        // Testes de nível hierárquico
        framework.test('Deve calcular nível hierárquico corretamente', () => {
            Assert.equal(new Account('1', 'ATIVO', 'ATIVO').getLevel(), 1);
            Assert.equal(new Account('1.1', 'ATIVO CIRCULANTE', 'ATIVO').getLevel(), 2);
            Assert.equal(new Account('1.1.01', 'Disponível', 'ATIVO').getLevel(), 3);
            Assert.equal(new Account('1.1.01.001', 'Caixa', 'ATIVO').getLevel(), 4);
        });
        
        framework.test('Deve identificar contas sintéticas corretamente', () => {
            Assert.true(new Account('1', 'ATIVO', 'ATIVO').isSynthetic());
            Assert.true(new Account('1.1', 'ATIVO CIRCULANTE', 'ATIVO').isSynthetic());
            Assert.true(new Account('1.1.01', 'Disponível', 'ATIVO').isSynthetic());
            Assert.false(new Account('1.1.01.001', 'Caixa', 'ATIVO').isSynthetic());
        });
        
        framework.test('Deve identificar contas analíticas corretamente', () => {
            Assert.false(new Account('1', 'ATIVO', 'ATIVO').isAnalytic());
            Assert.false(new Account('1.1', 'ATIVO CIRCULANTE', 'ATIVO').isAnalytic());
            Assert.false(new Account('1.1.01', 'Disponível', 'ATIVO').isAnalytic());
            Assert.true(new Account('1.1.01.001', 'Caixa', 'ATIVO').isAnalytic());
        });
        
        // Testes de atualização de saldo
        framework.test('Deve atualizar saldo corretamente', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            account.updateBalance(1000);
            Assert.equal(account.balance, 1000);
            
            account.updateBalance(-500);
            Assert.equal(account.balance, 500);
        });
        
        framework.test('Deve rejeitar valor não numérico para saldo', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            Assert.throws(() => {
                account.updateBalance('abc');
            }, 'Valor deve ser numérico');
        });
        
        framework.test('Deve definir saldo corretamente', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            account.setBalance(2500);
            Assert.equal(account.balance, 2500);
        });
        
        // Testes de natureza do saldo
        framework.test('Deve identificar saldo devedor para contas de ATIVO', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            account.setBalance(1000);
            Assert.true(account.hasDebitBalance());
            Assert.false(account.hasCreditBalance());
        });
        
        framework.test('Deve identificar saldo credor para contas de PASSIVO', () => {
            const account = new Account('2.1.01.001', 'Fornecedores', 'PASSIVO');
            account.setBalance(1000);
            Assert.true(account.hasCreditBalance());
            Assert.false(account.hasDebitBalance());
        });
        
        framework.test('Deve identificar saldo credor para contas de PL', () => {
            const account = new Account('3.1.01.001', 'Capital Social', 'PL');
            account.setBalance(1000);
            Assert.true(account.hasCreditBalance());
            Assert.false(account.hasDebitBalance());
        });
        
        framework.test('Deve identificar saldo credor para contas de RECEITA', () => {
            const account = new Account('4.1.01.001', 'Vendas', 'RECEITA');
            account.setBalance(1000);
            Assert.true(account.hasCreditBalance());
            Assert.false(account.hasDebitBalance());
        });
        
        framework.test('Deve identificar saldo devedor para contas de DESPESA', () => {
            const account = new Account('5.1.01.001', 'Salários', 'DESPESA');
            account.setBalance(1000);
            Assert.true(account.hasDebitBalance());
            Assert.false(account.hasCreditBalance());
        });
        
        // Testes de ativação/desativação
        framework.test('Deve ativar conta corretamente', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            account.isActive = false;
            account.activate();
            Assert.true(account.isActive);
        });
        
        framework.test('Deve desativar conta sem saldo', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            Assert.notThrows(() => {
                account.deactivate();
            });
            Assert.false(account.isActive);
        });
        
        framework.test('Deve rejeitar desativação de conta com saldo', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            account.setBalance(1000);
            Assert.throws(() => {
                account.deactivate();
            }, 'Não é possível desativar conta com saldo');
        });
        
        // Testes de serialização/deserialização
        framework.test('Deve serializar para JSON corretamente', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            account.setBalance(1500);
            
            const json = account.toJSON();
            Assert.equal(json.code, '1.1.01.001');
            Assert.equal(json.name, 'Caixa');
            Assert.equal(json.type, 'ATIVO');
            Assert.equal(json.balance, 1500);
            Assert.true(json.isActive);
            Assert.hasProperty(json, 'createdAt');
            Assert.hasProperty(json, 'updatedAt');
        });
        
        framework.test('Deve deserializar de JSON corretamente', () => {
            const json = {
                code: '1.1.01.001',
                name: 'Caixa',
                type: 'ATIVO',
                balance: 2000,
                isActive: true,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            const account = Account.fromJSON(json);
            Assert.equal(account.code, '1.1.01.001');
            Assert.equal(account.name, 'Caixa');
            Assert.equal(account.type, 'ATIVO');
            Assert.equal(account.balance, 2000);
            Assert.true(account.isActive);
        });
        
        // Testes de formatação
        framework.test('Deve formatar saldo em moeda brasileira', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            account.setBalance(1234.56);
            const formatted = account.getFormattedBalance();
            Assert.true(formatted.includes('1.234,56'));
        });
        
        framework.test('Deve retornar saldo absoluto', () => {
            const account = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            account.setBalance(-500);
            Assert.equal(account.getAbsoluteBalance(), 500);
            
            account.setBalance(300);
            Assert.equal(account.getAbsoluteBalance(), 300);
        });
        
        // Testes de clonagem e comparação
        framework.test('Deve clonar conta corretamente', () => {
            const original = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            original.setBalance(1000);
            
            const clone = original.clone();
            Assert.equal(clone.code, original.code);
            Assert.equal(clone.name, original.name);
            Assert.equal(clone.balance, original.balance);
            Assert.notEqual(clone, original); // Diferentes instâncias
        });
        
        framework.test('Deve comparar contas corretamente', () => {
            const account1 = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            const account2 = new Account('1.1.01.001', 'Caixa', 'ATIVO');
            const account3 = new Account('1.1.01.002', 'Bancos', 'ATIVO');
            
            Assert.true(account1.equals(account2));
            Assert.false(account1.equals(account3));
        });
        
        return framework.run();
    }
}