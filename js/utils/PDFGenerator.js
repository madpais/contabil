/**
 * Utilitário para geração de PDFs dos relatórios contábeis
 */
class PDFGenerator {
    
    /**
     * Gera PDF de um relatório
     */
    static generateReport(reportData, reportType, companyInfo = {}) {
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Configurar fonte
            doc.setFont('helvetica');
            
            // Adicionar cabeçalho
            this.addHeader(doc, reportType, companyInfo);
            
            // Adicionar conteúdo baseado no tipo de relatório
            switch (reportType) {
                case 'balance-sheet':
                    this.addBalanceSheet(doc, reportData);
                    break;
                case 'income-statement':
                    this.addIncomeStatement(doc, reportData);
                    break;
                case 'cash-flow':
                    this.addCashFlow(doc, reportData);
                    break;
                case 'trial-balance':
                    this.addTrialBalance(doc, reportData);
                    break;
                default:
                    this.addGenericReport(doc, reportData);
            }
            
            // Adicionar rodapé
            this.addFooter(doc, companyInfo);
            
            // Salvar PDF
            const fileName = `${reportType}-${DateUtils.formatDate(new Date(), 'yyyy-MM-dd')}.pdf`;
            doc.save(fileName);
            
            return true;
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            throw new Error(`Falha ao gerar PDF: ${error.message}`);
        }
    }
    
    /**
     * Adiciona cabeçalho ao PDF
     */
    static addHeader(doc, reportType, companyInfo) {
        const pageWidth = doc.internal.pageSize.width;
        let yPosition = 20;
        
        // Nome da empresa
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        const companyName = companyInfo.name || 'Empresa Exemplo Ltda';
        doc.text(companyName, pageWidth / 2, yPosition, { align: 'center' });
        
        yPosition += 8;
        
        // CNPJ
        if (companyInfo.cnpj) {
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`CNPJ: ${companyInfo.cnpj}`, pageWidth / 2, yPosition, { align: 'center' });
            yPosition += 8;
        }
        
        // Título do relatório
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        const reportTitle = this.getReportTitle(reportType);
        doc.text(reportTitle, pageWidth / 2, yPosition, { align: 'center' });
        
        yPosition += 8;
        
        // Período
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        const period = `Período: ${DateUtils.formatDate(new Date(), 'MMMM yyyy')}`;
        doc.text(period, pageWidth / 2, yPosition, { align: 'center' });
        
        // Linha separadora
        yPosition += 10;
        doc.line(20, yPosition, pageWidth - 20, yPosition);
        
        return yPosition + 10;
    }
    
    /**
     * Retorna título do relatório
     */
    static getReportTitle(reportType) {
        const titles = {
            'balance-sheet': 'BALANÇO PATRIMONIAL',
            'income-statement': 'DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO',
            'cash-flow': 'DEMONSTRAÇÃO DOS FLUXOS DE CAIXA',
            'trial-balance': 'BALANCETE DE VERIFICAÇÃO',
            'equity-changes': 'DEMONSTRAÇÃO DAS MUTAÇÕES DO PATRIMÔNIO LÍQUIDO'
        };
        
        return titles[reportType] || 'RELATÓRIO CONTÁBIL';
    }
    
    /**
     * Adiciona Balanço Patrimonial ao PDF
     */
    static addBalanceSheet(doc, data) {
        let yPosition = 60;
        const pageWidth = doc.internal.pageSize.width;
        const leftColumn = 20;
        const rightColumn = pageWidth / 2 + 10;
        
        // ATIVO
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('ATIVO', leftColumn, yPosition);
        yPosition += 8;
        
        // Ativo Circulante
        if (data.assets && data.assets.current) {
            yPosition = this.addBalanceGroup(doc, 'ATIVO CIRCULANTE', data.assets.current, leftColumn, yPosition);
        }
        
        // Ativo Não Circulante
        if (data.assets && data.assets.nonCurrent) {
            yPosition = this.addBalanceGroup(doc, 'ATIVO NÃO CIRCULANTE', data.assets.nonCurrent, leftColumn, yPosition);
        }
        
        // Total do Ativo
        doc.setFont('helvetica', 'bold');
        doc.text('TOTAL DO ATIVO', leftColumn, yPosition);
        doc.text(NumberUtils.formatCurrency(data.totalAssets || 0), leftColumn + 100, yPosition);
        
        // PASSIVO E PATRIMÔNIO LÍQUIDO (coluna direita)
        yPosition = 60;
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('PASSIVO', rightColumn, yPosition);
        yPosition += 8;
        
        // Passivo Circulante
        if (data.liabilities && data.liabilities.current) {
            yPosition = this.addBalanceGroup(doc, 'PASSIVO CIRCULANTE', data.liabilities.current, rightColumn, yPosition);
        }
        
        // Passivo Não Circulante
        if (data.liabilities && data.liabilities.nonCurrent) {
            yPosition = this.addBalanceGroup(doc, 'PASSIVO NÃO CIRCULANTE', data.liabilities.nonCurrent, rightColumn, yPosition);
        }
        
        // Patrimônio Líquido
        if (data.equity) {
            yPosition = this.addBalanceGroup(doc, 'PATRIMÔNIO LÍQUIDO', data.equity, rightColumn, yPosition);
        }
        
        // Total do Passivo + PL
        doc.setFont('helvetica', 'bold');
        doc.text('TOTAL DO PASSIVO + PL', rightColumn, yPosition);
        doc.text(NumberUtils.formatCurrency(data.totalLiabilitiesAndEquity || 0), rightColumn + 100, yPosition);
    }
    
    /**
     * Adiciona grupo de contas do balanço
     */
    static addBalanceGroup(doc, groupName, groupData, xPosition, yPosition) {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(groupName, xPosition, yPosition);
        yPosition += 6;
        
        if (groupData.accounts && Array.isArray(groupData.accounts)) {
            doc.setFont('helvetica', 'normal');
            groupData.accounts.forEach(account => {
                if (yPosition > 270) { // Nova página se necessário
                    doc.addPage();
                    yPosition = 20;
                }
                
                doc.text(`  ${account.name}`, xPosition, yPosition);
                doc.text(NumberUtils.formatCurrency(account.balance), xPosition + 100, yPosition);
                yPosition += 5;
            });
        }
        
        // Subtotal
        doc.setFont('helvetica', 'bold');
        doc.text(`Total ${groupName}`, xPosition, yPosition);
        doc.text(NumberUtils.formatCurrency(groupData.total || 0), xPosition + 100, yPosition);
        yPosition += 10;
        
        return yPosition;
    }
    
    /**
     * Adiciona DRE ao PDF
     */
    static addIncomeStatement(doc, data) {
        let yPosition = 60;
        const xPosition = 20;
        
        // Receitas
        if (data.revenues) {
            yPosition = this.addIncomeGroup(doc, 'RECEITAS', data.revenues, xPosition, yPosition);
        }
        
        // Despesas
        if (data.expenses) {
            yPosition = this.addIncomeGroup(doc, 'DESPESAS', data.expenses, xPosition, yPosition);
        }
        
        // Resultado Líquido
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        const resultText = data.netIncome >= 0 ? 'LUCRO LÍQUIDO' : 'PREJUÍZO LÍQUIDO';
        doc.text(resultText, xPosition, yPosition);
        doc.text(NumberUtils.formatCurrency(Math.abs(data.netIncome || 0)), xPosition + 120, yPosition);
    }
    
    /**
     * Adiciona grupo da DRE
     */
    static addIncomeGroup(doc, groupName, groupData, xPosition, yPosition) {
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(groupName, xPosition, yPosition);
        yPosition += 8;
        
        // Processar subgrupos
        Object.keys(groupData).forEach(key => {
            if (key !== 'total' && groupData[key].accounts) {
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text(`  ${groupData[key].name || key}`, xPosition, yPosition);
                yPosition += 6;
                
                doc.setFont('helvetica', 'normal');
                groupData[key].accounts.forEach(account => {
                    if (yPosition > 270) {
                        doc.addPage();
                        yPosition = 20;
                    }
                    
                    doc.text(`    ${account.name}`, xPosition, yPosition);
                    doc.text(NumberUtils.formatCurrency(account.balance), xPosition + 120, yPosition);
                    yPosition += 5;
                });
                
                // Subtotal
                doc.setFont('helvetica', 'bold');
                doc.text(`  Total ${groupData[key].name || key}`, xPosition, yPosition);
                doc.text(NumberUtils.formatCurrency(groupData[key].total || 0), xPosition + 120, yPosition);
                yPosition += 8;
            }
        });
        
        // Total do grupo
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(`TOTAL ${groupName}`, xPosition, yPosition);
        doc.text(NumberUtils.formatCurrency(groupData.total || 0), xPosition + 120, yPosition);
        yPosition += 12;
        
        return yPosition;
    }
    
    /**
     * Adiciona Balancete ao PDF
     */
    static addTrialBalance(doc, data) {
        let yPosition = 60;
        const xPosition = 20;
        
        // Cabeçalho da tabela
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('Código', xPosition, yPosition);
        doc.text('Conta', xPosition + 25, yPosition);
        doc.text('Débito', xPosition + 100, yPosition);
        doc.text('Crédito', xPosition + 130, yPosition);
        doc.text('Saldo', xPosition + 160, yPosition);
        
        yPosition += 8;
        doc.line(xPosition, yPosition - 2, xPosition + 180, yPosition - 2);
        
        // Contas
        doc.setFont('helvetica', 'normal');
        if (data.accounts && Array.isArray(data.accounts)) {
            data.accounts.forEach(account => {
                if (yPosition > 270) {
                    doc.addPage();
                    yPosition = 20;
                }
                
                doc.text(account.code, xPosition, yPosition);
                doc.text(account.name.substring(0, 30), xPosition + 25, yPosition);
                doc.text(NumberUtils.formatCurrency(account.debitBalance || 0), xPosition + 100, yPosition);
                doc.text(NumberUtils.formatCurrency(account.creditBalance || 0), xPosition + 130, yPosition);
                doc.text(NumberUtils.formatCurrency(account.balance || 0), xPosition + 160, yPosition);
                
                yPosition += 6;
            });
        }
        
        // Totais
        yPosition += 5;
        doc.line(xPosition, yPosition - 2, xPosition + 180, yPosition - 2);
        doc.setFont('helvetica', 'bold');
        doc.text('TOTAIS', xPosition + 25, yPosition);
        doc.text(NumberUtils.formatCurrency(data.totalDebits || 0), xPosition + 100, yPosition);
        doc.text(NumberUtils.formatCurrency(data.totalCredits || 0), xPosition + 130, yPosition);
    }
    
    /**
     * Adiciona DFC ao PDF
     */
    static addCashFlow(doc, data) {
        let yPosition = 60;
        const xPosition = 20;
        
        // Atividades Operacionais
        if (data.operating) {
            yPosition = this.addCashFlowSection(doc, 'ATIVIDADES OPERACIONAIS', data.operating, xPosition, yPosition);
        }
        
        // Atividades de Investimento
        if (data.investing) {
            yPosition = this.addCashFlowSection(doc, 'ATIVIDADES DE INVESTIMENTO', data.investing, xPosition, yPosition);
        }
        
        // Atividades de Financiamento
        if (data.financing) {
            yPosition = this.addCashFlowSection(doc, 'ATIVIDADES DE FINANCIAMENTO', data.financing, xPosition, yPosition);
        }
        
        // Variação Líquida de Caixa
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('VARIAÇÃO LÍQUIDA DE CAIXA', xPosition, yPosition);
        doc.text(NumberUtils.formatCurrency(data.netCashFlow || 0), xPosition + 120, yPosition);
    }
    
    /**
     * Adiciona seção da DFC
     */
    static addCashFlowSection(doc, sectionName, sectionData, xPosition, yPosition) {
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(sectionName, xPosition, yPosition);
        yPosition += 8;
        
        // Itens da seção (implementação simplificada)
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        if (sectionData.total !== undefined) {
            doc.text(`Total ${sectionName}`, xPosition, yPosition);
            doc.text(NumberUtils.formatCurrency(sectionData.total), xPosition + 120, yPosition);
            yPosition += 10;
        }
        
        return yPosition;
    }
    
    /**
     * Adiciona rodapé ao PDF
     */
    static addFooter(doc, companyInfo) {
        const pageHeight = doc.internal.pageSize.height;
        const pageWidth = doc.internal.pageSize.width;
        let yPosition = pageHeight - 30;
        
        // Linha separadora
        doc.line(20, yPosition - 5, pageWidth - 20, yPosition - 5);
        
        // Data de geração
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(`Gerado em: ${DateUtils.formatDate(new Date(), 'dd/MM/yyyy HH:mm')}`, 20, yPosition);
        
        // Assinatura do responsável
        if (companyInfo.accountant) {
            yPosition += 15;
            doc.text('_________________________________', pageWidth - 120, yPosition);
            yPosition += 5;
            doc.text(companyInfo.accountant.name || 'Contador Responsável', pageWidth - 120, yPosition);
            yPosition += 4;
            doc.text(`CRC: ${companyInfo.accountant.crc || ''}`, pageWidth - 120, yPosition);
        }
    }
    
    /**
     * Adiciona relatório genérico
     */
    static addGenericReport(doc, data) {
        let yPosition = 60;
        const xPosition = 20;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('Relatório gerado automaticamente pelo sistema.', xPosition, yPosition);
        yPosition += 10;
        
        // Adicionar dados em formato JSON (para debug)
        if (data) {
            const jsonString = JSON.stringify(data, null, 2);
            const lines = jsonString.split('\n');
            
            lines.forEach(line => {
                if (yPosition > 270) {
                    doc.addPage();
                    yPosition = 20;
                }
                
                doc.text(line.substring(0, 80), xPosition, yPosition);
                yPosition += 4;
            });
        }
    }
}