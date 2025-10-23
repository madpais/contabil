/**
 * Framework simples de testes unitários
 * Implementa funcionalidades básicas para execução de testes
 */
class TestFramework {
    constructor() {
        this.tests = [];
        this.results = {
            passed: 0,
            failed: 0,
            total: 0,
            errors: []
        };
    }
    
    /**
     * Adiciona um teste
     */
    test(description, testFunction) {
        this.tests.push({
            description,
            testFunction
        });
    }
    
    /**
     * Executa todos os testes
     */
    async run() {
        console.log('🧪 Iniciando execução dos testes...\n');
        
        for (const test of this.tests) {
            try {
                await test.testFunction();
                this.results.passed++;
                console.log(`✅ ${test.description}`);
            } catch (error) {
                this.results.failed++;
                this.results.errors.push({
                    test: test.description,
                    error: error.message
                });
                console.log(`❌ ${test.description}`);
                console.log(`   Erro: ${error.message}`);
            }
            this.results.total++;
        }
        
        this.printSummary();
        return this.results;
    }
    
    /**
     * Imprime resumo dos resultados
     */
    printSummary() {
        console.log('\n📊 Resumo dos Testes:');
        console.log(`Total: ${this.results.total}`);
        console.log(`Passou: ${this.results.passed}`);
        console.log(`Falhou: ${this.results.failed}`);
        
        if (this.results.failed > 0) {
            console.log('\n❌ Testes que falharam:');
            this.results.errors.forEach(error => {
                console.log(`- ${error.test}: ${error.error}`);
            });
        }
        
        const successRate = ((this.results.passed / this.results.total) * 100).toFixed(1);
        console.log(`\n📈 Taxa de sucesso: ${successRate}%`);
    }
}

/**
 * Funções de asserção para testes
 */
class Assert {
    static equal(actual, expected, message = '') {
        if (actual !== expected) {
            throw new Error(`${message} - Esperado: ${expected}, Recebido: ${actual}`);
        }
    }
    
    static notEqual(actual, expected, message = '') {
        if (actual === expected) {
            throw new Error(`${message} - Valores não deveriam ser iguais: ${actual}`);
        }
    }
    
    static true(value, message = '') {
        if (value !== true) {
            throw new Error(`${message} - Esperado: true, Recebido: ${value}`);
        }
    }
    
    static false(value, message = '') {
        if (value !== false) {
            throw new Error(`${message} - Esperado: false, Recebido: ${value}`);
        }
    }
    
    static throws(fn, expectedError = null, message = '') {
        try {
            fn();
            throw new Error(`${message} - Esperado que a função lance um erro`);
        } catch (error) {
            if (expectedError && !error.message.includes(expectedError)) {
                throw new Error(`${message} - Erro esperado: ${expectedError}, Recebido: ${error.message}`);
            }
        }
    }
    
    static notThrows(fn, message = '') {
        try {
            fn();
        } catch (error) {
            throw new Error(`${message} - Não esperado erro: ${error.message}`);
        }
    }
    
    static approximately(actual, expected, tolerance = 0.01, message = '') {
        if (Math.abs(actual - expected) > tolerance) {
            throw new Error(`${message} - Esperado: ~${expected}, Recebido: ${actual} (tolerância: ${tolerance})`);
        }
    }
    
    static arrayEqual(actual, expected, message = '') {
        if (!Array.isArray(actual) || !Array.isArray(expected)) {
            throw new Error(`${message} - Ambos valores devem ser arrays`);
        }
        
        if (actual.length !== expected.length) {
            throw new Error(`${message} - Arrays têm tamanhos diferentes: ${actual.length} vs ${expected.length}`);
        }
        
        for (let i = 0; i < actual.length; i++) {
            if (actual[i] !== expected[i]) {
                throw new Error(`${message} - Diferença no índice ${i}: ${actual[i]} vs ${expected[i]}`);
            }
        }
    }
    
    static instanceOf(actual, expectedClass, message = '') {
        if (!(actual instanceof expectedClass)) {
            throw new Error(`${message} - Esperado instância de ${expectedClass.name}, Recebido: ${actual.constructor.name}`);
        }
    }
    
    static hasProperty(object, property, message = '') {
        if (!object.hasOwnProperty(property)) {
            throw new Error(`${message} - Objeto não possui propriedade: ${property}`);
        }
    }
}

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.TestFramework = TestFramework;
    window.Assert = Assert;
}