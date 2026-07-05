// Adicionamos o "export" para que o app.js consiga importá-lo
export class PontoModel {
    constructor() {
        this.STORAGE_KEY = 'ponto_eletronico_dados';
        this.LGPD_KEY = 'ponto_eletronico_lgpd';
    }
    // ... TODO O RESTANTE DO CÓDIGO DO MODEL CONTINUA EXATAMENTE IGUAL ...
    obterDados() {
        this.verificarExpiracaoDados();
        const dados = localStorage.getItem(this.STORAGE_KEY);
        return dados ? JSON.parse(dados) : {};
    }
    salvarDados(dados) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(dados));
    }
    registrarConsentimentoLGPD() {
        const info = { aceito: true, data: new Date().toISOString() };
        localStorage.setItem(this.LGPD_KEY, JSON.stringify(info));
    }
    possuiConsentimentoLGPD() {
        return localStorage.getItem(this.LGPD_KEY) !== null;
    }
    verificarExpiracaoDados() {
        const lgpd = localStorage.getItem(this.LGPD_KEY);
        if (lgpd) {
            const dataAceite = new Date(JSON.parse(lgpd).data);
            const umAnoAtras = new Date();
            umAnoAtras.setFullYear(umAnoAtras.getFullYear() - 1);
            if (dataAceite < umAnoAtras) {
                localStorage.removeItem(this.STORAGE_KEY);
                localStorage.removeItem(this.LGPD_KEY);
            }
        }
    }
       minutosParaTexto(minutos) {
        // Trocado de 'minutes' para 'minutos'
        const sinal = minutos < 0 ? '-' : ''; 
        const absMinutos = Math.abs(minutos);
        const h = String(Math.floor(absMinutos / 60)).padStart(2, '0');
        const m = String(absMinutos % 60).padStart(2, '0');
        return `${sinal}${h}:${m}`;
    }

    textoParaMinutos(texto) {
        if (!texto) return 0;
        const [h, m] = texto.split(':').map(Number);
        return (h * 60) + m;
    }
}
