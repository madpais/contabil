/**
 * Testes unitários para as classes Transaction e Entry
 * Testa validação de partidas dobradas, cálculos e serialização
 */
class TransactionTest {
    static run() {
        const framework = new TestFramework();
        
        // Testes da classe Entry
        framework.test('Deve criar Entry válida com débito', () => {
            const entry = new Entry('1.1.01.001', 1000, 0);
            Assert.equal(entry.accountCode, '1.1.01.001');
            Assert.equal(entry.debitAmount, 1000);
            Assert.equal(entry.creditAmount, 0);
            Assert.true(entry.isDebit());
            Assert.false(entry.isCredit());
        });
        
        framework.test('Deve criar Entry válida com crédito', () => {
            const entry = new Entry('2.1.01.001', 0, 1000);
            Assert.equal(entry.accountCode, '2.1.01.001');
            Assert.equal(entry.debitAmount, 0);
            Assert.equal(entry.creditAmount, 1000);
            Assert.false(entry.isDebit());
            Assert.true(entry.isCredit());
        });
        
        framework.test('Deve rejeitar Entry com débito e crédito simultaneamente', () => {
            Assert.throws(() => {
                new Entry('1.1.01.001', 500, 500);
            }, 'Um lançamento não pode ter débito e crédito simultaneamente');
        });
        
        framework.test('Deve rejeitar Entry sem valor', () => {
            Assert.throws(() => {
                new Entry('1.1.01.001', 0, 0);
            }, 'Um lançamento deve ter valor de débito ou crédito');
        });
        
        framework.test('Deve rejeitar valores negativos', () => {
            Assert.throws(() => {
                new Entry('1.1.01.001', -100, 0);
            }, 'Valores devem ser números não negativos');
        });
        
        framework.test('Deve arredondar valores para 2 casas decimais', () => {
            const entry = new Entry('1.1.01.001', 123.456, 0);
            Assert.equal(entry.debitAmount, 123.46);
        });
        
        framework.test('Deve retornar valor correto do lançamento', () => {
            const debitEntry = new Entry('1.1.01.001', 1000, 0);
            const creditEntry = new Entry('2.1.01.001', 0, 1000);
            
            Assert.equal(debitEntry.getAmount(), 1000);
            Assert.equal(creditEntry.getAmount(), 1000);
        });
        
        // Testes da classe Transaction
        framework.test('Deve criar transação válida balanceada', () => {
            const entries = [
                new Entry('1.1.01.001', 1000, 0), // Débito Caixa
                new Entry('4.1.01.001', 0, 1000)  // Crédito Vendas
            ];
            
            const transaction = new Transaction('2024-01-15', 'Venda à vista', entries);
            Assert.equal(transaction.description, 'Venda à vista');
            Assert.equal(transaction.totalDebit, 1000);
            Assert.equal(transaction.totalCredit, 1000);
            Assert.true(transaction.isBalanced);
            Assert.equal(transaction.entries.length, 2);
        });
        
        framework.test('Deve rejeitar transação não balanceada', () => {
            const entries = [
                new Entry('1.1.01.001', 1000, 0), // Débito Caixa
                new Entry('4.1.01.001', 0, 500)   // Crédito Vendas (valor diferente)
            ];
            
            Assert.throws(() => {
                new Transaction('2024-01-15', 'Transação inválida', entries);
            }, 'Transação não está balanceada');
        });
        
        framework.test('Deve rejeitar transação com menos de 2 lançamentos', () => {
            const entries = [
                new Entry('1.1.01.001', 1000, 0)
            ];
            
            Assert.throws(() => {
                new Transaction('2024-01-15', 'Transação inválida', entries);
            }, 'Uma transação deve ter pelo menos 2 lançamentos');
        });
        
        framework.test('Deve rejeitar descrição vazia', () => {
            const entries = [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 1000)
            ];
            
            Assert.throws(() => {
                new Transaction('2024-01-15', '', entries);
            }, 'Descrição da transação é obrigatória');
        });
        
        framework.test('Deve rejeitar data inválida', () => {
            const entries = [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 1000)
            ];
            
            Assert.throws(() => {
                new Transaction('data-inválida', 'Teste', entries);
            }, 'Data da transação é inválida');
        });
        
        framework.test('Deve rejeitar contas duplicadas', () => {
            const entries = [
                new Entry('1.1.01.001', 500, 0),
                new Entry('1.1.01.001', 500, 0), // Conta duplicada
                new Entry('4.1.01.001', 0, 1000)
            ];
            
            Assert.throws(() => {
                new Transaction('2024-01-15', 'Transação inválida', entries);
            }, 'Não é permitido lançamentos duplicados na mesma conta');
        });
        
        // Testes de manipulação de lançamentos
        framework.test('Deve adicionar lançamento corretamente', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 500, 0),
                new Entry('4.1.01.001', 0, 500)
            ]);
            
            transaction.addEntry('1.1.01.002', 300, 0); // Adicionar débito
            transaction.addEntry('4.1.01.002', 0, 300); // Adicionar crédito para balancear
            
            Assert.equal(transaction.entries.length, 4);
            Assert.equal(transaction.totalDebit, 800);
            Assert.equal(transaction.totalCredit, 800);
            Assert.true(transaction.isBalanced);
        });
        
        framework.test('Deve remover lançamento corretamente', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('1.1.01.002', 500, 0),
                new Entry('4.1.01.001', 0, 1500)
            ]);
            
            transaction.removeEntry(1); // Remove segundo lançamento
            Assert.equal(transaction.entries.length, 2);
            Assert.equal(transaction.totalDebit, 1000);
            Assert.equal(transaction.totalCredit, 1500);
            Assert.false(transaction.isBalanced);
        });
        
        // Testes de cálculos
        framework.test('Deve calcular totais corretamente', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('1.1.01.002', 500, 0),
                new Entry('4.1.01.001', 0, 1200),
                new Entry('4.1.01.002', 0, 300)
            ]);
            
            Assert.equal(transaction.totalDebit, 1500);
            Assert.equal(transaction.totalCredit, 1500);
            Assert.true(transaction.isBalanced);
        });
        
        framework.test('Deve calcular diferença de balanceamento', () => {
            const entries = [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 800)
            ];
            
            // Criar transação sem validação para testar cálculo
            const transaction = Object.create(Transaction.prototype);
            transaction.entries = entries;
            transaction.calculateTotals();
            
            Assert.equal(transaction.getBalanceDifference(), 200);
        });
        
        // Testes de consulta
        framework.test('Deve retornar lançamentos de débito', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('1.1.01.002', 500, 0),
                new Entry('4.1.01.001', 0, 1500)
            ]);
            
            const debitEntries = transaction.getDebitEntries();
            Assert.equal(debitEntries.length, 2);
            Assert.equal(debitEntries[0].debitAmount, 1000);
            Assert.equal(debitEntries[1].debitAmount, 500);
        });
        
        framework.test('Deve retornar lançamentos de crédito', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 800),
                new Entry('4.1.01.002', 0, 200)
            ]);
            
            const creditEntries = transaction.getCreditEntries();
            Assert.equal(creditEntries.length, 2);
            Assert.equal(creditEntries[0].creditAmount, 800);
            Assert.equal(creditEntries[1].creditAmount, 200);
        });
        
        framework.test('Deve verificar se envolve conta específica', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 1000)
            ]);
            
            Assert.true(transaction.involvesAccount('1.1.01.001'));
            Assert.true(transaction.involvesAccount('4.1.01.001'));
            Assert.false(transaction.involvesAccount('2.1.01.001'));
        });
        
        framework.test('Deve retornar valor para conta específica', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 1000)
            ]);
            
            Assert.equal(transaction.getAmountForAccount('1.1.01.001'), 1000);
            Assert.equal(transaction.getAmountForAccount('4.1.01.001'), 1000);
            Assert.equal(transaction.getAmountForAccount('2.1.01.001'), 0);
        });
        
        framework.test('Deve identificar débito/crédito para conta específica', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 1000)
            ]);
            
            Assert.true(transaction.isDebitForAccount('1.1.01.001'));
            Assert.false(transaction.isDebitForAccount('4.1.01.001'));
        });
        
        // Testes de formatação
        framework.test('Deve formatar valores monetários', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1234.56, 0),
                new Entry('4.1.01.001', 0, 1234.56)
            ]);
            
            const formattedDebit = transaction.getFormattedTotalDebit();
            const formattedCredit = transaction.getFormattedTotalCredit();
            
            Assert.true(formattedDebit.includes('1.234,56'));
            Assert.true(formattedCredit.includes('1.234,56'));
        });
        
        framework.test('Deve formatar data brasileira', () => {
            const transaction = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 1000)
            ]);
            
            const formattedDate = transaction.getFormattedDate();
            Assert.equal(formattedDate, '15/01/2024');
        });
        
        // Testes de serialização/deserialização
        framework.test('Deve serializar transação para JSON', () => {
            const transaction = new Transaction('2024-01-15', 'Venda à vista', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 1000)
            ]);
            
            const json = transaction.toJSON();
            Assert.hasProperty(json, 'id');
            Assert.equal(json.description, 'Venda à vista');
            Assert.equal(json.totalDebit, 1000);
            Assert.equal(json.totalCredit, 1000);
            Assert.true(json.isBalanced);
            Assert.equal(json.entries.length, 2);
        });
        
        framework.test('Deve deserializar transação de JSON', () => {
            const json = {
                id: 'TXN_123',
                date: '2024-01-15T00:00:00.000Z',
                description: 'Venda à vista',
                entries: [
                    { accountCode: '1.1.01.001', debitAmount: 1000, creditAmount: 0 },
                    { accountCode: '4.1.01.001', debitAmount: 0, creditAmount: 1000 }
                ],
                totalDebit: 1000,
                totalCredit: 1000,
                isBalanced: true,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            const transaction = Transaction.fromJSON(json);
            Assert.equal(transaction.id, 'TXN_123');
            Assert.equal(transaction.description, 'Venda à vista');
            Assert.equal(transaction.totalDebit, 1000);
            Assert.equal(transaction.totalCredit, 1000);
            Assert.true(transaction.isBalanced);
        });
        
        // Testes de clonagem
        framework.test('Deve clonar transação corretamente', () => {
            const original = new Transaction('2024-01-15', 'Teste', [
                new Entry('1.1.01.001', 1000, 0),
                new Entry('4.1.01.001', 0, 1000)
            ]);
            
            const clone = original.clone();
            Assert.equal(clone.description, original.description);
            Assert.equal(clone.totalDebit, original.totalDebit);
            Assert.equal(clone.totalCredit, original.totalCredit);
            Assert.notEqual(clone.id, original.id); // IDs devem ser diferentes
        });
        
        // Testes de tolerância para arredondamento
        framework.test('Deve aceitar pequenas diferenças por arredondamento', () => {
            const entries = [
                new Entry('1.1.01.001', 100.01, 0),
                new Entry('4.1.01.001', 0, 100.00)
            ];
            
            // Criar transação com diferença mínima (0.01)
            Assert.notThrows(() => {
                new Transaction('2024-01-15', 'Teste arredondamento', entries);
            });
        });
        
        return framework.run();
    }
}