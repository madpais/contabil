/**
 * Script Node.js para executar testes unitários
 * Executa os testes fora do navegador para validação
 */

// Simular ambiente de navegador para os modelos
global.window = {};

// Carregar modelos de dados
require('./js/models/Account.js');
require('./js/models/Transaction.js');
require('./js/models/ChartOfAccounts.js');

// Carregar framework de testes
require('./js/tests/TestFramework.js');
require('./js/tests/AccountTest.js');
require('./js/tests/TransactionTest.js');
require('./js/tests/ChartOfAccountsTest.js');
require('./js/tests/TestRunner.js');

// Executar testes
async function main() {
    console.log('🧪 Executando testes unitários dos modelos de dados...\n');
    
    try {
        const results = await runAllTests();
        
        // Verificar se todos os testes passaram
        if (results.totalFailed === 0) {
            console.log('\n✅ Todos os testes passaram com sucesso!');
            process.exit(0);
        } else {
            console.log(`\n❌ ${results.totalFailed} teste(s) falharam.`);
            process.exit(1);
        }
        
    } catch (error) {
        console.error('❌ Erro ao executar testes:', error);
        process.exit(1);
    }
}

main();