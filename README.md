# Sistema Contábil Completo

Um sistema contábil completo desenvolvido em HTML, CSS e JavaScript, seguindo as normas contábeis brasileiras.

## 🎯 Características Principais

- ✅ **Partidas Dobradas** - Validação automática de balanceamento
- ✅ **Plano de Contas** - Estrutura hierárquica conforme padrões brasileiros
- ✅ **Demonstrações Contábeis** - BP, DRE, DFC, DMPL, Balancete
- ✅ **Regime de Competência** - Ajustes automáticos de competência
- ✅ **Depreciação Automática** - Cálculo e lançamento automático
- ✅ **Backup/Restore** - Sistema completo de backup em JSON
- ✅ **Exportação PDF** - Relatórios exportáveis com assinatura
- ✅ **Interface Responsiva** - Funciona em desktop, tablet e mobile
- ✅ **Persistência Local** - Dados salvos no navegador (localStorage)

## 🚀 Como Usar

### 1. Instalação
```bash
# Clone ou baixe os arquivos
# Não requer instalação - funciona direto no navegador
```

### 2. Execução
```bash
# Abra o arquivo index.html no seu navegador
# O sistema inicializa automaticamente
```

### 3. Primeiro Uso
1. **Configure a Empresa**: Vá em "Configurações" e preencha os dados da empresa
2. **Crie Lançamentos**: Use "Lançamentos" para registrar transações contábeis
3. **Visualize Relatórios**: Acesse "Relatórios" para gerar demonstrações
4. **Faça Backup**: Use "Configurações" para exportar seus dados

## 📊 Funcionalidades

### Dashboard
- Resumo da situação patrimonial
- Indicadores de resultado
- Gráfico de evolução financeira
- Alertas de inconsistências

### Lançamentos Contábeis
- Formulário com validação em tempo real
- Sistema de partidas dobradas
- Busca e filtros avançados
- Histórico completo de transações

### Plano de Contas
- Estrutura hierárquica padrão brasileira
- Contas de Ativo, Passivo, PL, Receitas e Despesas
- Visualização em árvore
- Saldos atualizados automaticamente

### Demonstrações Contábeis
- **Balanço Patrimonial** - Situação patrimonial
- **DRE** - Demonstração do Resultado do Exercício
- **DFC** - Demonstração dos Fluxos de Caixa (métodos direto e indireto)
- **DMPL** - Demonstração das Mutações do Patrimônio Líquido
- **Balancete** - Balancete de Verificação

### Recursos Avançados
- Cálculo automático de depreciação
- Ajustes de competência
- Encerramento de exercício
- Indicadores financeiros (liquidez, rentabilidade, endividamento)
- Sistema de auditoria com logs
- Validações conforme normas brasileiras

## 🏗️ Arquitetura

### Estrutura de Arquivos
```
sistema-contabil/
├── index.html              # Página principal
├── css/
│   ├── main.css            # Estilos principais
│   ├── components.css      # Componentes específicos
│   └── reports.css         # Estilos dos relatórios
├── js/
│   ├── models/             # Modelos de dados
│   │   ├── Account.js
│   │   ├── Transaction.js
│   │   ├── ChartOfAccounts.js
│   │   └── FinancialStatement.js
│   ├── controllers/        # Controladores
│   │   ├── TransactionController.js
│   │   ├── AccountController.js
│   │   └── ReportController.js
│   ├── views/              # Views da interface
│   │   ├── DashboardView.js
│   │   ├── TransactionView.js
│   │   └── ReportView.js
│   ├── services/           # Serviços
│   │   ├── StorageService.js
│   │   ├── ValidationService.js
│   │   └── CalculationService.js
│   ├── utils/              # Utilitários
│   │   ├── DateUtils.js
│   │   ├── NumberUtils.js
│   │   └── PDFGenerator.js
│   └── app.js              # Aplicação principal
└── README.md
```

### Padrão Arquitetural
- **MVC** - Model-View-Controller
- **SPA** - Single Page Application
- **Modular** - Código organizado em módulos
- **Responsivo** - Interface adaptável

## 💾 Persistência de Dados

O sistema utiliza **localStorage** do navegador para persistir dados:

- **Contas** - Plano de contas e saldos
- **Transações** - Histórico completo de lançamentos
- **Configurações** - Dados da empresa e preferências
- **Auditoria** - Log de operações para rastreabilidade

### Backup e Restore
- **Exportação** - Gera arquivo JSON com todos os dados
- **Importação** - Restaura dados de arquivo de backup
- **Integridade** - Validação automática dos dados

## 🔧 Tecnologias Utilizadas

- **HTML5** - Estrutura semântica
- **CSS3** - Estilos modernos e responsivos
- **JavaScript ES6+** - Lógica da aplicação
- **Chart.js** - Gráficos interativos
- **jsPDF** - Geração de PDFs
- **Font Awesome** - Ícones

## 📋 Conformidade

O sistema segue as normas contábeis brasileiras:

- **NBCs** - Normas Brasileiras de Contabilidade
- **CPCs** - Comitê de Pronunciamentos Contábeis
- **Lei 6.404/76** - Lei das Sociedades Anônimas
- **ITG 2000** - Escrituração Contábil

### Validações Implementadas
- Partidas dobradas obrigatórias
- Códigos de conta padronizados
- Validação de CNPJ
- Regime de competência
- Estrutura das demonstrações

## 🎨 Interface

### Design
- **Clean** - Interface limpa e intuitiva
- **Responsivo** - Funciona em todos os dispositivos
- **Acessível** - Navegação por teclado e contraste adequado
- **Moderno** - Design contemporâneo

### Usabilidade
- Validação em tempo real
- Feedback visual claro
- Navegação intuitiva
- Atalhos de teclado
- Mensagens de erro explicativas

## 🔒 Segurança

- **Validação Client-Side** - Todas as entradas são validadas
- **Integridade de Dados** - Verificações automáticas
- **Auditoria** - Log completo de operações
- **Backup Seguro** - Dados exportáveis

## 📱 Compatibilidade

### Navegadores Suportados
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### Dispositivos
- Desktop (Windows, Mac, Linux)
- Tablets (iOS, Android)
- Smartphones (iOS, Android)

## 🚀 Próximos Passos

### Melhorias Futuras
- [ ] Integração com APIs bancárias
- [ ] Relatórios customizáveis
- [ ] Múltiplas empresas
- [ ] Sincronização em nuvem
- [ ] App mobile nativo
- [ ] Integração com e-Social/SPED

### Contribuições
Este é um projeto de demonstração. Para uso em produção, considere:
- Implementar backend para persistência
- Adicionar autenticação e autorização
- Implementar testes automatizados
- Adicionar mais validações de negócio

## 📄 Licença

Este projeto é fornecido como exemplo educacional. Use por sua conta e risco.

## 📞 Suporte

Para dúvidas sobre contabilidade, consulte sempre um contador profissional registrado no CRC.

---

**Sistema Contábil Completo** - Desenvolvido seguindo as melhores práticas contábeis e de desenvolvimento web.