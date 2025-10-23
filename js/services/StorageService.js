/**
 * Classe StorageService - Gerencia persistência de dados no localStorage
 * Implementa serialização/deserialização e backup/restore
 */
class StorageService {
    static STORAGE_KEYS = {
        ACCOUNTS: 'contabil_accounts',
        TRANSACTIONS: 'contabil_transactions',
        SETTINGS: 'contabil_settings',
        COMPANY: 'contabil_company',
        BACKUP: 'contabil_backup',
        AUDIT_LOG: 'contabil_audit_log'
    };
    
    /**
     * Salva dados no localStorage
     */
    static save(key, data) {
        try {
            const serializedData = JSON.stringify(data, null, 2);
            localStorage.setItem(key, serializedData);
            
            // Log da operação para auditoria
            this.logOperation('SAVE', key, { size: serializedData.length });
            
            return true;
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            throw new Error(`Falha ao salvar dados: ${error.message}`);
        }
    }
    
    /**
     * Carrega dados do localStorage
     */
    static load(key) {
        try {
            const data = localStorage.getItem(key);
            if (data === null) {
                return null;
            }
            
            const parsedData = JSON.parse(data);
            
            // Log da operação para auditoria
            this.logOperation('LOAD', key, { found: true });
            
            return parsedData;
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            
            // Log do erro
            this.logOperation('LOAD_ERROR', key, { error: error.message });
            
            return null;
        }
    }
    
    /**
     * Remove dados do localStorage
     */
    static remove(key) {
        try {
            localStorage.removeItem(key);
            
            // Log da operação para auditoria
            this.logOperation('REMOVE', key);
            
            return true;
        } catch (error) {
            console.error('Erro ao remover dados:', error);
            throw new Error(`Falha ao remover dados: ${error.message}`);
        }
    }
    
    /**
     * Verifica se uma chave existe no localStorage
     */
    static exists(key) {
        return localStorage.getItem(key) !== null;
    }
    
    /**
     * Retorna o tamanho dos dados armazenados
     */
    static getSize(key) {
        const data = localStorage.getItem(key);
        return data ? data.length : 0;
    }
    
    /**
     * Retorna informações sobre o uso do localStorage
     */
    static getStorageInfo() {
        const info = {
            totalSize: 0,
            keys: {},
            available: true
        };
        
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                const size = this.getSize(key);
                info.keys[key] = size;
                info.totalSize += size;
            }
        } catch (error) {
            info.available = false;
            info.error = error.message;
        }
        
        return info;
    }
    
    /**
     * Limpa todos os dados do sistema contábil
     */
    static clearAll() {
        try {
            Object.values(this.STORAGE_KEYS).forEach(key => {
                if (this.exists(key)) {
                    this.remove(key);
                }
            });
            
            this.logOperation('CLEAR_ALL');
            
            return true;
        } catch (error) {
            console.error('Erro ao limpar dados:', error);
            throw new Error(`Falha ao limpar dados: ${error.message}`);
        }
    }
    
    /**
     * Cria backup completo dos dados
     */
    static createBackup() {
        try {
            const backup = {
                version: '1.0',
                timestamp: new Date().toISOString(),
                data: {}
            };
            
            // Incluir todos os dados do sistema
            Object.entries(this.STORAGE_KEYS).forEach(([name, key]) => {
                const data = this.load(key);
                if (data !== null) {
                    backup.data[name] = data;
                }
            });
            
            // Adicionar metadados
            backup.metadata = {
                totalKeys: Object.keys(backup.data).length,
                storageInfo: this.getStorageInfo()
            };
            
            this.logOperation('BACKUP_CREATE', null, { 
                keys: Object.keys(backup.data).length 
            });
            
            return backup;
        } catch (error) {
            console.error('Erro ao criar backup:', error);
            throw new Error(`Falha ao criar backup: ${error.message}`);
        }
    }
    
    /**
     * Restaura dados de um backup
     */
    static restoreBackup(backupData) {
        try {
            // Validar estrutura do backup
            if (!backupData || !backupData.data || !backupData.version) {
                throw new Error('Formato de backup inválido');
            }
            
            // Criar backup atual antes de restaurar
            const currentBackup = this.createBackup();
            this.save(this.STORAGE_KEYS.BACKUP + '_pre_restore', currentBackup);
            
            // Restaurar dados
            let restoredKeys = 0;
            Object.entries(backupData.data).forEach(([name, data]) => {
                if (this.STORAGE_KEYS[name]) {
                    this.save(this.STORAGE_KEYS[name], data);
                    restoredKeys++;
                }
            });
            
            this.logOperation('BACKUP_RESTORE', null, { 
                restoredKeys,
                backupVersion: backupData.version,
                backupTimestamp: backupData.timestamp
            });
            
            return {
                success: true,
                restoredKeys,
                backupVersion: backupData.version
            };
        } catch (error) {
            console.error('Erro ao restaurar backup:', error);
            throw new Error(`Falha ao restaurar backup: ${error.message}`);
        }
    }
    
    /**
     * Exporta dados para download
     */
    static exportData() {
        try {
            const backup = this.createBackup();
            const dataStr = JSON.stringify(backup, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            // Criar link para download
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `sistema-contabil-backup-${new Date().toISOString().split('T')[0]}.json`;
            
            // Trigger download
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Cleanup
            URL.revokeObjectURL(url);
            
            this.logOperation('EXPORT_DATA');
            
            return true;
        } catch (error) {
            console.error('Erro ao exportar dados:', error);
            throw new Error(`Falha ao exportar dados: ${error.message}`);
        }
    }
    
    /**
     * Importa dados de arquivo
     */
    static importData(file) {
        return new Promise((resolve, reject) => {
            try {
                const reader = new FileReader();
                
                reader.onload = (event) => {
                    try {
                        const backupData = JSON.parse(event.target.result);
                        const result = this.restoreBackup(backupData);
                        resolve(result);
                    } catch (error) {
                        reject(new Error(`Erro ao processar arquivo: ${error.message}`));
                    }
                };
                
                reader.onerror = () => {
                    reject(new Error('Erro ao ler arquivo'));
                };
                
                reader.readAsText(file);
            } catch (error) {
                reject(new Error(`Falha ao importar dados: ${error.message}`));
            }
        });
    }
    
    /**
     * Registra operação no log de auditoria
     */
    static logOperation(operation, key = null, metadata = {}) {
        try {
            const logEntry = {
                timestamp: new Date().toISOString(),
                operation,
                key,
                metadata,
                userAgent: navigator.userAgent,
                url: window.location.href
            };
            
            // Carregar log existente
            let auditLog = this.load(this.STORAGE_KEYS.AUDIT_LOG) || [];
            
            // Adicionar nova entrada
            auditLog.push(logEntry);
            
            // Manter apenas os últimos 1000 registros
            if (auditLog.length > 1000) {
                auditLog = auditLog.slice(-1000);
            }
            
            // Salvar log atualizado (sem logging recursivo)
            localStorage.setItem(this.STORAGE_KEYS.AUDIT_LOG, JSON.stringify(auditLog));
            
        } catch (error) {
            console.warn('Erro ao registrar log de auditoria:', error);
        }
    }
    
    /**
     * Retorna log de auditoria
     */
    static getAuditLog(limit = 100) {
        try {
            const auditLog = this.load(this.STORAGE_KEYS.AUDIT_LOG) || [];
            return auditLog.slice(-limit).reverse(); // Mais recentes primeiro
        } catch (error) {
            console.error('Erro ao carregar log de auditoria:', error);
            return [];
        }
    }
    
    /**
     * Limpa log de auditoria
     */
    static clearAuditLog() {
        try {
            this.remove(this.STORAGE_KEYS.AUDIT_LOG);
            return true;
        } catch (error) {
            console.error('Erro ao limpar log de auditoria:', error);
            return false;
        }
    }
    
    /**
     * Verifica integridade dos dados
     */
    static validateIntegrity() {
        const report = {
            valid: true,
            errors: [],
            warnings: [],
            summary: {}
        };
        
        try {
            // Verificar cada tipo de dado
            Object.entries(this.STORAGE_KEYS).forEach(([name, key]) => {
                try {
                    const data = this.load(key);
                    if (data !== null) {
                        report.summary[name] = {
                            exists: true,
                            size: this.getSize(key),
                            type: typeof data
                        };
                        
                        // Validações específicas por tipo
                        if (name === 'ACCOUNTS' && (!data || typeof data !== 'object')) {
                            report.errors.push(`Dados de contas inválidos: ${key}`);
                            report.valid = false;
                        }
                        
                        if (name === 'TRANSACTIONS' && (!Array.isArray(data))) {
                            report.errors.push(`Dados de transações devem ser um array: ${key}`);
                            report.valid = false;
                        }
                    } else {
                        report.summary[name] = { exists: false };
                    }
                } catch (error) {
                    report.errors.push(`Erro ao validar ${key}: ${error.message}`);
                    report.valid = false;
                }
            });
            
            // Verificar disponibilidade do localStorage
            const storageInfo = this.getStorageInfo();
            if (!storageInfo.available) {
                report.errors.push('localStorage não está disponível');
                report.valid = false;
            }
            
        } catch (error) {
            report.errors.push(`Erro geral na validação: ${error.message}`);
            report.valid = false;
        }
        
        return report;
    }
    
    /**
     * Migra dados para nova versão (se necessário)
     */
    static migrateData(fromVersion, toVersion) {
        try {
            this.logOperation('MIGRATE_START', null, { fromVersion, toVersion });
            
            // Implementar migrações específicas conforme necessário
            // Por enquanto, apenas log da operação
            
            this.logOperation('MIGRATE_COMPLETE', null, { fromVersion, toVersion });
            
            return true;
        } catch (error) {
            console.error('Erro na migração de dados:', error);
            this.logOperation('MIGRATE_ERROR', null, { 
                fromVersion, 
                toVersion, 
                error: error.message 
            });
            throw new Error(`Falha na migração: ${error.message}`);
        }
    }
}