/**
 * Utilitários para manipulação de datas
 */
class DateUtils {
    
    /**
     * Formata data para exibição em português brasileiro
     */
    static formatDate(date, format = 'dd/MM/yyyy') {
        if (!date) return '';
        
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';
        
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        
        switch (format) {
            case 'dd/MM/yyyy':
                return `${day}/${month}/${year}`;
            case 'dd/MM/yyyy HH:mm':
                return `${day}/${month}/${year} ${hours}:${minutes}`;
            case 'dd/MM/yyyy HH:mm:ss':
                return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
            case 'yyyy-MM-dd':
                return `${year}-${month}-${day}`;
            case 'MM/yyyy':
                return `${month}/${year}`;
            case 'MMMM yyyy':
                return `${this.getMonthName(d.getMonth())} ${year}`;
            default:
                return d.toLocaleDateString('pt-BR');
        }
    }
    
    /**
     * Retorna nome do mês em português
     */
    static getMonthName(monthIndex) {
        const months = [
            'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
            'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ];
        return months[monthIndex] || '';
    }
    
    /**
     * Retorna nome do dia da semana em português
     */
    static getDayName(dayIndex) {
        const days = [
            'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
            'Quinta-feira', 'Sexta-feira', 'Sábado'
        ];
        return days[dayIndex] || '';
    }
    
    /**
     * Converte string de data brasileira para objeto Date
     */
    static parseDate(dateString) {
        if (!dateString) return null;
        
        // Formato dd/MM/yyyy
        const brazilianFormat = /^(\d{2})\/(\d{2})\/(\d{4})$/;
        const match = dateString.match(brazilianFormat);
        
        if (match) {
            const [, day, month, year] = match;
            return new Date(year, month - 1, day);
        }
        
        // Tentar formato ISO
        const isoDate = new Date(dateString);
        return isNaN(isoDate.getTime()) ? null : isoDate;
    }
    
    /**
     * Retorna data atual formatada
     */
    static getCurrentDate(format = 'dd/MM/yyyy') {
        return this.formatDate(new Date(), format);
    }
    
    /**
     * Retorna primeiro dia do mês
     */
    static getFirstDayOfMonth(date = new Date()) {
        const d = new Date(date);
        return new Date(d.getFullYear(), d.getMonth(), 1);
    }
    
    /**
     * Retorna último dia do mês
     */
    static getLastDayOfMonth(date = new Date()) {
        const d = new Date(date);
        return new Date(d.getFullYear(), d.getMonth() + 1, 0);
    }
    
    /**
     * Retorna primeiro dia do ano
     */
    static getFirstDayOfYear(date = new Date()) {
        const d = new Date(date);
        return new Date(d.getFullYear(), 0, 1);
    }
    
    /**
     * Retorna último dia do ano
     */
    static getLastDayOfYear(date = new Date()) {
        const d = new Date(date);
        return new Date(d.getFullYear(), 11, 31);
    }
    
    /**
     * Adiciona dias a uma data
     */
    static addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }
    
    /**
     * Adiciona meses a uma data
     */
    static addMonths(date, months) {
        const result = new Date(date);
        result.setMonth(result.getMonth() + months);
        return result;
    }
    
    /**
     * Adiciona anos a uma data
     */
    static addYears(date, years) {
        const result = new Date(date);
        result.setFullYear(result.getFullYear() + years);
        return result;
    }
    
    /**
     * Calcula diferença em dias entre duas datas
     */
    static daysDifference(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const timeDiff = Math.abs(d2.getTime() - d1.getTime());
        return Math.ceil(timeDiff / (1000 * 3600 * 24));
    }
    
    /**
     * Calcula diferença em meses entre duas datas
     */
    static monthsDifference(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        return Math.abs((d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth()));
    }
    
    /**
     * Verifica se uma data está dentro de um período
     */
    static isDateInPeriod(date, startDate, endDate) {
        const d = new Date(date);
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        return d >= start && d <= end;
    }
    
    /**
     * Verifica se é fim de semana
     */
    static isWeekend(date) {
        const d = new Date(date);
        const day = d.getDay();
        return day === 0 || day === 6; // Domingo ou Sábado
    }
    
    /**
     * Retorna próximo dia útil
     */
    static getNextBusinessDay(date) {
        let nextDay = this.addDays(date, 1);
        
        while (this.isWeekend(nextDay)) {
            nextDay = this.addDays(nextDay, 1);
        }
        
        return nextDay;
    }
    
    /**
     * Retorna data no formato para input HTML
     */
    static toInputFormat(date) {
        if (!date) return '';
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';
        
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        
        return `${year}-${month}-${day}`;
    }
    
    /**
     * Retorna período contábil padrão (mês atual)
     */
    static getCurrentPeriod() {
        const now = new Date();
        return {
            startDate: this.getFirstDayOfMonth(now),
            endDate: this.getLastDayOfMonth(now),
            name: `${this.getMonthName(now.getMonth())} ${now.getFullYear()}`
        };
    }
    
    /**
     * Retorna período anterior
     */
    static getPreviousPeriod(currentPeriod = null) {
        const period = currentPeriod || this.getCurrentPeriod();
        const previousMonth = this.addMonths(period.startDate, -1);
        
        return {
            startDate: this.getFirstDayOfMonth(previousMonth),
            endDate: this.getLastDayOfMonth(previousMonth),
            name: `${this.getMonthName(previousMonth.getMonth())} ${previousMonth.getFullYear()}`
        };
    }
    
    /**
     * Retorna período do ano
     */
    static getYearPeriod(year = null) {
        const targetYear = year || new Date().getFullYear();
        
        return {
            startDate: new Date(targetYear, 0, 1),
            endDate: new Date(targetYear, 11, 31),
            name: `Ano ${targetYear}`
        };
    }
    
    /**
     * Valida se uma string é uma data válida
     */
    static isValidDate(dateString) {
        const date = this.parseDate(dateString);
        return date !== null && !isNaN(date.getTime());
    }
    
    /**
     * Retorna idade em anos
     */
    static getAge(birthDate, referenceDate = new Date()) {
        const birth = new Date(birthDate);
        const reference = new Date(referenceDate);
        
        let age = reference.getFullYear() - birth.getFullYear();
        const monthDiff = reference.getMonth() - birth.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && reference.getDate() < birth.getDate())) {
            age--;
        }
        
        return age;
    }
    
    /**
     * Formata período para exibição
     */
    static formatPeriod(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (start.getFullYear() === end.getFullYear()) {
            if (start.getMonth() === end.getMonth()) {
                return `${this.getMonthName(start.getMonth())} ${start.getFullYear()}`;
            } else {
                return `${this.getMonthName(start.getMonth())} a ${this.getMonthName(end.getMonth())} ${start.getFullYear()}`;
            }
        } else {
            return `${this.formatDate(start, 'MM/yyyy')} a ${this.formatDate(end, 'MM/yyyy')}`;
        }
    }
    
    /**
     * Retorna timestamp atual
     */
    static now() {
        return new Date().getTime();
    }
    
    /**
     * Converte timestamp para data
     */
    static fromTimestamp(timestamp) {
        return new Date(timestamp);
    }
}