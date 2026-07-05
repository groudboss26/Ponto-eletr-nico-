export class PontoView {
    constructor() {
        this.btnRegistrar = document.getElementById('btn-registrar');
        this.txtDataHora = document.getElementById('txt-data-hora');
        this.listaPonto = document.getElementById('lista-ponto');
        this.saldoAcumulado = document.getElementById('saldo-acumulado');
        this.containerAlertas = document.getElementById('container-alertas');
        
        this.modalLGPD = document.getElementById('modalLGPD');
        this.btnAceitarLGPD = document.getElementById('btn-aceitar-lgpd');
        this.btnExportar = document.getElementById('btn-exportar');
        this.seletorMesAno = document.getElementById('seletor-mes-ano');

        this.iniciarRelogio();
    }

    iniciarRelogio() {
        setInterval(() => {
            const agora = new Date();
            this.txtDataHora.textContent = agora.toLocaleString('pt-BR');
        }, 1000);
    }

    mostrarModalLGPD(callbackSucesso) {
        if (this.modalLGPD) {
            this.modalLGPD.style.display = 'flex'; // Exibe o modal usando CSS
            
            if (this.btnAceitarLGPD) {
                this.btnAceitarLGPD.onclick = () => {
                    this.esconderModalLGPD();
                    if (typeof callbackSucesso === 'function') {
                        callbackSucesso();
                    }
                };
            }
        }
    }

    esconderModalLGPD() {
        if (this.modalLGPD) {
            this.modalLGPD.style.display = 'none'; // Oculta o modal usando CSS
        }
    }

    limparAlertas() {
        this.containerAlertas.innerHTML = '';
    }

    exibirAlerta(mensagem, tipo = 'warning') {
        const div = document.createElement('div');
        div.className = `alert alert-${tipo}`;
        div.innerHTML = `<strong>Aviso:</strong> ${mensagem}`;
        this.containerAlertas.appendChild(div);
    }

      preencherSeletorMeses(dados, mesAnoSelecionado, callbackMudanca) {
        if (!this.seletorMesAno) return;
        
        // Limpa as opções antigas
        this.seletorMesAno.innerHTML = '';
        const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
        
        const chavesMeses = new Set();
        const agora = new Date();
        
        // Garante que o mês atual sempre esteja na lista
        chavesMeses.add(`${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`);
        
        // Adiciona meses que já possuem histórico salvo no banco
        Object.keys(dados).forEach(dataStr => {
            if (dataStr.includes('-')) {
                const partes = dataStr.split('-');
                if (partes.length >= 2) {
                    chavesMeses.add(`${partes[0]}-${partes[1]}`);
                }
            }
        });

        // Ordena e preenche as tags <option>
        Array.from(chavesMeses).sort().forEach(chave => {
            const [ano, mes] = chave.split('-');
            const nomeMes = meses[parseInt(mes) - 1];
            const option = document.createElement('option');
            option.value = chave;
            option.textContent = `${nomeMes} / ${ano}`;
            if (chave === mesAnoSelecionado) option.selected = true;
            this.seletorMesAno.appendChild(option);
        });

        // Remove listeners antigos atribuídos diretamente via propriedade
        this.seletorMesAno.onchange = null;

        // Atribui o novo evento de troca de mês de forma limpa
        this.seletorMesAno.onchange = (e) => {
            callbackMudanca(e.target.value);
        };
    }


    renderizarTabela(dados, dias, callbackJustificativa, callbackEditarHorario) {
        this.listaPonto.innerHTML = '';

        dias.forEach(dataStr => {
            const tr = document.createElement('tr');
            const dataFormatada = dataStr.split('-').reverse().slice(0, 2).join('/');
            
            let linhaHtml = `<td>${dataFormatada}</td>`;
            const registro = dados[dataStr];

            if (registro && registro.justificativa) {
                linhaHtml += `<td colspan="4"><span class="badge bg-secondary">${registro.justificativa}</span></td>`;
            } else if (registro && registro.faltaMarcacao) {
                linhaHtml += `<td colspan="4"><select class="select-justificativa" data-data="${dataStr}"><option value="">Justificar...</option><option value="Folga">Folga</option><option value="Falta">Falta</option><option value="Atestado">Atestado</option><option value="Férias">Férias</option></select></td>`;
            } else {
                const r = registro || { e1: '-', s1: '-', e2: '-', s2: '-' };
                linhaHtml += `
                    <td class="celula-horario" data-data="${dataStr}" data-col="e1" style="cursor: pointer; font-weight: 500;">${r.e1 || '-'}</td>
                    <td class="celula-horario" data-data="${dataStr}" data-col="s1" style="cursor: pointer; font-weight: 500;">${r.s1 || '-'}</td>
                    <td class="celula-horario" data-data="${dataStr}" data-col="e2" style="cursor: pointer; font-weight: 500;">${r.e2 || '-'}</td>
                    <td class="celula-horario" data-data="${dataStr}" data-col="s2" style="cursor: pointer; font-weight: 500;">${r.s2 || '-'}</td>
                `;
            }

            let classeSaldo = 'text-muted';
            let textoSaldo = '00:00';
            if (registro && registro.saldoDiario && registro.saldoDiario !== 0) {
                classeSaldo = registro.saldoDiario > 0 ? 'text-success' : 'text-danger';
                textoSaldo = registro.saldoTexto || '00:00';
            }
            linhaHtml += `<td class="${classeSaldo}" style="font-weight: bold;">${textoSaldo}</td>`;
            
            tr.innerHTML = linhaHtml;
            this.listaPonto.appendChild(tr);
        });

        document.querySelectorAll('.select-justificativa').forEach(select => {
            select.addEventListener('change', (e) => {
                callbackJustificativa(e.target.dataset.data, e.target.value);
            });
        });

        document.querySelectorAll('.celula-horario').forEach(celula => {
            celula.addEventListener('click', (e) => {
                const data = e.target.dataset.data;
                const coluna = e.target.dataset.col;
                const valorAtual = e.target.textContent.trim() === '-' ? '' : e.target.textContent.trim();
                callbackEditarHorario(data, coluna, valorAtual);
            });
        });
    }

    atualizarSaldoAcumulado(saldoTexto, saldoMinutos) {
        this.saldoAcumulado.textContent = saldoTexto;
        if (saldoMinutos > 0) {
            this.saldoAcumulado.style.color = '#27ae60';
        } else if (saldoMinutos < 0) {
            this.saldoAcumulado.style.color = '#dc3545';
        } else {
            this.saldoAcumulado.style.color = '#2c3e50';
        }
    }
}
