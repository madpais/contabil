/**
 * Executor de testes unitários para modelos de dados
 * Executa todos os testes e gera relatório consolidado
 */
class TestRunner {
    constructor() {
        this.testSuites = [];
        this.overallResults = {
            totalTests: 0,
            totalPassed: 0,
            totalFailed: 0,
            suiteResults: [],
            startTime: null,
            endTime: null
        };
    }
    
    /**
     * Adiciona uma suíte de testes
     */
    addTestSuite(name, testClass) {
        this.testSuites.push({
            name,
            testClass
        });
    }
    
    /**
     * Executa todas as suítes de testes
     */
    async runAll() {
        console.log('🚀 Iniciando execução de todos os testes unitários...\n');
        console.log('=' .repeat(60));
        
        this.overallResults.startTime = new Date();
        
        for (const suite of this.testSuites) {
            console.log(`\n📋 Executando: ${suite.name}`);
            console.log('-'.repeat(40));
            
            try {
                const results = await suite.testClass.run();
                
                this.overallResults.suiteResults.push({
                    name: suite.name,
                    ...results
                });
                
                this.overallResults.totalTests += results.total;
                this.overallResults.totalPassed += results.passed;
                this.overallResults.totalFailed += results.failed;
                
            } catch (error) {
                console.error(`❌ Erro ao executar ${suite.name}: ${error.message}`);
                this.overallResults.suiteResults.push({
                    name: suite.name,
                    total: 0,
                    passed: 0,
                    failed: 1,
                    errors: [{ test: 'Suite Execution', error: error.message }]
                });
                this.overallResults.totalFailed++;
            }
        }
        
        this.overallResults.endTime = new Date();
        this.printOverallSummary();
        
        return this.overallResults;
    }
    
    /**
     * Imprime resumo geral dos testes
     */
    printOverallSummary() {
        const duration = this.overallResults.endTime - this.overallResults.startTime;
        
        console.log('\n' + '='.repeat(60));
        console.log('📊 RESUMO GERAL DOS TESTES');
        console.log('='.repeat(60));
        
        console.log(`⏱️  Tempo de execução: ${duration}ms`);
        console.log(`📈 Total de testes: ${this.overallResults.totalTests}`);
        console.log(`✅ Testes aprovados: ${this.overallResults.totalPassed}`);
        console.log(`❌ Testes falharam: ${this.overallResults.totalFailed}`);
        
        const successRate = this.overallResults.totalTests > 0 
            ? ((this.overallResults.totalPassed / this.overallResults.totalTests) * 100).toFixed(1)
            : 0;
        
        console.log(`📊 Taxa de sucesso: ${successRate}%`);
        
        // Resumo por suíte
        console.log('\n📋 Resultados por suíte:');
        this.overallResults.suiteResults.forEach(suite => {
            const suiteRate = suite.total > 0 
                ? ((suite.passed / suite.total) * 100).toFixed(1)
                : 0;
            
            const status = suite.failed === 0 ? '✅' : '❌';
            console.log(`${status} ${suite.name}: ${suite.passed}/${suite.total} (${suiteRate}%)`);
        });
        
        // Listar erros se houver
        if (this.overallResults.totalFailed > 0) {
            console.log('\n❌ ERROS ENCONTRADOS:');
            this.overallResults.suiteResults.forEach(suite => {
                if (suite.errors && suite.errors.length > 0) {
                    console.log(`\n🔍 ${suite.name}:`);
                    suite.errors.forEach(error => {
                        console.log(`   • ${error.test}: ${error.error}`);
                    });
                }
            });
        }
        
        // Status final
        console.log('\n' + '='.repeat(60));
        if (this.overallResults.totalFailed === 0) {
            console.log('🎉 TODOS OS TESTES PASSARAM!');
        } else {
            console.log(`⚠️  ${this.overallResults.totalFailed} TESTE(S) FALHARAM`);
        }
        console.log('='.repeat(60));
    }
    
    /**
     * Gera relatório em formato JSON
     */
    generateJSONReport() {
        return {
            ...this.overallResults,
            duration: this.overallResults.endTime - this.overallResults.startTime,
            timestamp: new Date().toISOString(),
            environment: {
                userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Node.js',
                platform: typeof navigator !== 'undefined' ? navigator.platform : process.platform
            }
        };
    }
    
    /**
     * Salva relatório em localStorage (se disponível)
     */
    saveReport() {
        if (typeof localStorage !== 'undefined') {
            const report = this.generateJSONReport();
            localStorage.setItem('test_report_' + Date.now(), JSON.stringify(report));
            console.log('📄 Relatório salvo no localStorage');
        }
    }
}

/**
 * Função principal para executar todos os testes
 */
async function runAllTests() {
    const runner = new TestRunner();
    
    // Adicionar todas as suítes de testes
    runner.addTestSuite('Account Model Tests', AccountTest);
    runner.addTestSuite('Transaction Model Tests', TransactionTest);
    runner.addTestSuite('Chart of Accounts Tests', ChartOfAccountsTest);
    
    // Executar todos os testes
    const results = await runner.runAll();
    
    // Salvar relatório
    runner.saveReport();
    
    return results;
}

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.TestRunner = TestRunner;
    window.runAllTests = runAllTests;
}