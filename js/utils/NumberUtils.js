/**
 * Utilitários para manipulação de números e valores monetários
 */
class NumberUtils {
    
    /**
     * Formata valor monetário em Real brasileiro
     */
    static formatCurrency(value, options = {}) {
        const defaults = {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        };
        
        const config = { ...defaults, ...options };
        
        try {
            const numValue = parseFloat(value) || 0;
            return new Intl.NumberFormat('pt-BR', config).format(numValue);
        } catch (error) {
            return 'R$ 0,00';
        }
    }
    
    /**
     * Formata número com separadores de milhares
     */
    static formatNumber(value, decimals = 2) {
        try {
            const numValue = parseFloat(value) || 0;
            return new Intl.NumberFormat('pt-BR', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            }).format(numValue);
        } catch (error) {
            return '0,00';
        }
    }
    
    /**
     * Remove formatação de valor monetário e retorna número
     */
    static parseCurrency(currencyString) {
        if (!currencyString || typeof currencyString !== 'string') {
            return 0;
        }
        
        // Remove símbolos de moeda, espaços e pontos de milhares
        const cleanString = currencyString
            .replace(/[R$\s]/g, '')
            .replace(/\./g, '')
            .replace(',', '.');
        
        const value = parseFloat(cleanString);
        return isNaN(value) ? 0 : value;
    }
    
    /**
     * Arredonda valor para número específico de casas decimais
     */
    static round(value, decimals = 2) {
        const factor = Math.pow(10, decimals);
        return Math.round((parseFloat(value) || 0) * factor) / factor;
    }
    
    /**
     * Verifica se um valor é zero (considerando tolerância)
     */
    static isZero(value, tolerance = 0.01) {
        return Math.abs(parseFloat(value) || 0) < tolerance;
    }
    
    /**
     * Soma array de valores
     */
    static sum(values) {
        if (!Array.isArray(values)) {
            return 0;
        }
        
        return values.reduce((total, value) => {
            return total + (parseFloat(value) || 0);
        }, 0);
    }
    
    /**
     * Calcula percentual de um valor em relação ao total
     */
    static calculatePercentage(value, total) {
        if (!total || total === 0) {
            return 0;
        }
        
        return ((parseFloat(value) || 0) / (parseFloat(total) || 1)) * 100;
    }
}