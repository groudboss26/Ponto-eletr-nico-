export class PontoController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.jornadaPadrao = (7 * 60) + 20; // 7h20min convertidas em minutos (440 minutos para Escala 6x1)
        
        // Define o mês inicial baseado na folha do mês atual (Formato: YYYY-MM)
        const agora = new Date();
        this.mesAnoAtual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;
        
        this.init();
    }

    init() {
        // Verifica o consentimento e injeta a ação de guardar caso clique em aceitar
        if (this.model && !this.model.possuiConsentimentoLGPD()) {
            if (this.view) {
                this.view.mostrarModalLGPD(() => {
                    this.model.registrarConsentimentoLGPD();
                    this.renderizarSistema();
                });
            }
        }

        // Configura de forma robusta o evento do botão de Registrar
        if (this.view && this.view.btnRegistrar) {
            this.view.btnRegistrar.onclick = () => this.registrarMarcacao();
        }
        
        // Configura de forma robusta o evento do botão de Exportar PDF
        if (this.view && this.view.btnExportar) {
            this.view.btnExportar.onclick = () => this.exportarPDF();
        }

        this.renderizarSistema();
    }

    gerarDiasMesSelecionado() {
        const [ano, mes] = this.mesAnoAtual.split('-').map(Number);
        const totalDias = new Date(ano, mes, 0).getDate(); // Captura corretamente a quantidade de dias daquele mês
        const dias = [];

        for (let i = 1; i <= totalDias; i++) {
            const diaStr = String(i).padStart(2, '0');
            const mesStr = String(mes).padStart(2, '0');
            dias.push(`${ano}-${mesStr}-${diaStr}`);
        }
        return dias;
    }

    registrarMarcacao() {
        const agora = new Date();
        const ano = agora.getFullYear();
        const mes = String(agora.getMonth() + 1).padStart(2, '0');
        const dia = String(agora.getDate()).padStart(2, '0');
        const dataStr = `${ano}-${mes}-${dia}`;
        
        const horaStr = String(agora.getHours()).padStart(2, '0') + ':' + String(agora.getMinutes()).padStart(2, '0');
        
        let dados = this.model.obterDados();

        if (!dados[dataStr]) {
            dados[dataStr] = { e1: null, s1: null, e2: null, s2: null };
        }

        const registroDiario = dados[dataStr];

        if (registroDiario.faltaMarcacao || registroDiario.justificativa) {
            delete registroDiario.faltaMarcacao;
            delete registroDiario.justificativa;
            delete registroDiario.saldoDiario;
            delete registroDiario.saldoTexto;
        }

        if (!registroDiario.e1) registroDiario.e1 = horaStr;
        else if (!registroDiario.s1) registroDiario.s1 = horaStr;
        else if (!registroDiario.e2) registroDiario.e2 = horaStr;
        else if (!registroDiario.s2) registroDiario.s2 = horaStr;
        else return;

        // Atualiza a visualização do mês corrente para que o colaborador veja seu ponto imediatamente
        this.mesAnoAtual = `${ano}-${mes}`;

        this.model.salvarDados(dados);
        this.renderizarSistema();
    }

    tratarJustificativa(data, valor) {
        if (!valor) return;
        
        let dados = this.model.obterDados();

        if (valor === 'Férias') {
            if (confirm("Deseja aplicar férias para este dia e os próximos 29 dias subsequentes?")) {
                const [ano, mes, dia] = data.split('-').map(Number);
                let dataAtual = new Date(ano, mes - 1, dia);
                
                for (let i = 0; i < 30; i++) {
                    const a = dataAtual.getFullYear();
                    const m = String(dataAtual.getMonth() + 1).padStart(2, '0');
                    const d = String(dataAtual.getDate()).padStart(2, '0');
                    const chaveData = `${a}-${m}-${d}`;
                    dados[chaveData] = { justificativa: 'Férias', saldoDiario: 0 };
                    dataAtual.setDate(dataAtual.getDate() + 1);
                }
            } else {
                dados[data] = { justificativa: 'Férias', saldoDiario: 0 };
            }
        } else {
            dados[data] = { 
                justificativa: valor, 
                saldoDiario: valor === 'Folga' || valor === 'Atestado' ? 0 : -this.jornadaPadrao 
            };
            if (valor === 'Falta') {
                dados[data].saldoTexto = `-${this.model.minutosParaTexto(this.jornadaPadrao)}`;
            }
        }

        this.model.salvarDados(dados);
        this.renderizarSistema();
    }

    tratarEdicaoHorario(data, coluna, valorAtual) {
        const novoHorario = prompt(`Alterar horário (${coluna.toUpperCase()}) do dia ${data.split('-').reverse().join('/')}:\nDigite no formato HH:MM ou deixe vazio para remover:`, valorAtual);
        
        if (novoHorario === null) return;

        let dados = this.model.obterDados();

        if (novoHorario.trim() === '') {
            if (dados[data]) {
                dados[data][coluna] = null;
                if (!dados[data].e1 && !dados[data].s1 && !dados[data].e2 && !dados[data].s2) {
                    delete dados[data];
                }
            }
        } else {
            const regexHora = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
            if (!regexHora.test(novoHorario.trim())) {
                alert("Formato de hora inválido! Use o formato HH:MM (Ex: 08:00, 17:30).");
                return;
            }

            if (!dados[data]) {
                dados[data] = { e1: null, s1: null, e2: null, s2: null };
            }
            dados[data][coluna] = novoHorario.trim();
            delete dados[data].faltaMarcacao;
            delete dados[data].justificativa;
        }

        this.model.salvarDados(dados);
        this.renderizarSistema();
    }

    renderizarSistema() {
        this.view.limparAlertas();
        const dados = this.model.obterDados();
        const dias = this.gerarDiasMesSelecionado();
        
        const ago = new Date();
        const hojeStr = `${ago.getFullYear()}-${String(ago.getMonth() + 1).padStart(2, '0')}-${String(ago.getDate()).padStart(2, '0')}`;
        
        let saldoAcumuladoMinutos = 0;
        let contadorFaltasConsecutivas = 0;
        let disparouAlertaAbandono = false;

        // Atualiza as opções do seletor e monitora trocas de mês de forma segura
        this.view.preencherSeletorMeses(dados, this.mesAnoAtual, (novaChave) => {
            if (this.mesAnoAtual !== novaChave) {
                this.mesAnoAtual = novaChave; // Altera o estado do mês ativo no Controller
                this.renderizarSistema();     // Renderiza os dias e marcações do mês selecionado
            }
        });

        dias.forEach(diaStr => {
            // Regra corrigida: apenas dias estritamente anteriores (<) geram falta automática
            if (diaStr < hojeStr) {
                if (!dados[diaStr] || (!dados[diaStr].e1 && !dados[diaStr].justificativa)) {
                    dados[diaStr] = { ...dados[diaStr], faltaMarcacao: true };
                }
            }

            const registro = dados[diaStr];
            
            // REGRA: Monitoramento de Faltas Injustificadas Consecutivas
            if (registro && (registro.faltaMarcacao || registro.justificativa === 'Falta')) {
                contadorFaltasConsecutivas++;
                if (contadorFaltasConsecutivas >= 3 && !disparouAlertaAbandono) {
                    this.view.exibirAlerta(
                        "Faltas Consecutivas: O sistema detectou uma sequência de ausências. Faltas injustificadas seguidas podem caracterizar abandono de emprego, além de passíveis de penalidades como advertência por escrito, suspensão ou demissão por justa causa.", 
                        "danger"
                    );
                    disparouAlertaAbandono = true;
                }
            } else {
                if (registro && registro.justificativa !== 'Falta') {
                    contadorFaltasConsecutivas = 0;
                }
            }

            // Processamento e cálculo de saldos
            if (registro && !registro.justificativa && !registro.faltaMarcacao) {
                let totalTrabalhado = 0;
                let temPeriodoCompleto = false;

                if (registro.e1 && registro.s1) {
                    const m1 = this.model.textoParaMinutos(registro.e1);
                    const m2 = this.model.textoParaMinutos(registro.s1);
                    
                    // REGRA: Excesso de jornada na 1ª etapa (Mais de 5 horas consecutivas = 300 minutos)
                    const duracaoPrimeiraEtapa = m2 - m1;
                    if (duracaoPrimeiraEtapa > 300) {
                        const dataFormatada = diaStr.split('-').reverse().join('/');
                        this.view.exibirAlerta(
                            `Excesso de jornada na 1ª etapa no dia ${dataFormatada}: Você trabalhou mais de 5 horas consecutivas antes do intervalo. Uma notificação automática foi encaminhada ao setor de Recursos Humanos.`, 
                            "danger"
                        );
                    }
                    totalTrabalhado += duracaoPrimeiraEtapa;
                    temPeriodoCompleto = true;
                }

                if (registro.e2 && registro.s2) {
                    const m3 = this.model.textoParaMinutos(registro.e2);
                    const m4 = this.model.textoParaMinutos(registro.s2);
                    totalTrabalhado += (m4 - m3);
                    temPeriodoCompleto = true;
                }

                // Se o dia for o de hoje e não tiver todos os quatro registros preenchidos,
                // não mostramos o saldo diário nem debitamos ainda (dia em andamento).
                // Mas se for um dia passado e tiver pelo menos um período preenchido, calculamos o saldo.
                const ehHoje = (diaStr === hojeStr);
                const diaCompleto = registro.e1 && registro.s1 && registro.e2 && registro.s2;

                if (temPeriodoCompleto && (!ehHoje || diaCompleto)) {
                    registro.saldoDiario = totalTrabalhado - this.jornadaPadrao;
                    registro.saldoTexto = this.model.minutosParaTexto(registro.saldoDiario);
                } else {
                    delete registro.saldoDiario;
                    delete registro.saldoTexto;
                }
                
                if (registro.saldoDiario !== undefined) {
                    saldoAcumuladoMinutos += registro.saldoDiario;
                }
            } else if (registro && registro.justificativa) {
                if (registro.saldoDiario !== undefined) {
                    saldoAcumuladoMinutos += registro.saldoDiario;
                }
            }
        });

        // REGRA: Comunicação de Horas Extras vs Horas Negativas acumuladas
        if (saldoAcumuladoMinutos > 0) {
            this.view.exibirAlerta(
                "Comunicação de Horas Extras: Sempre que o sistema computar horas extraordinárias, exibirá um lembrete para que o funcionário as comunique ao encarregado responsável pelo seu setor.", 
                "success"
            );
        } else if (saldoAcumuladoMinutos < 0) {
            this.view.exibirAlerta(
                "Comunicação de Horas Negativas: Ao registrar saldo negativo, o sistema orientará o funcionário a informar o gestor para planejar a compensação dessas horas devedoras.", 
                "warning"
            );
        }

        this.view.renderizarTabela(
            dados, 
            dias, 
            (data, valor) => this.tratarJustificativa(data, valor),
            (data, coluna, valorAtual) => this.tratarEdicaoHorario(data, coluna, valorAtual)
        );
        this.view.atualizarSaldoAcumulado(this.model.minutosParaTexto(saldoAcumuladoMinutos), saldoAcumuladoMinutos);
    }

    exportarPDF() {
        try {
            const dataAtual = new Date();
            const [anoAtual, mesNumero] = this.mesAnoAtual.split('-');
            
            const dataObjeto = new Date(anoAtual, parseInt(mesNumero) - 1, 1);
            const nomeMes = dataObjeto.toLocaleString('pt-BR', { month: 'long' });
            const nomeArquivo = `Folha_de_Ponto_${nomeMes}_${anoAtual}.pdf`;
            
            const dados = this.model.obterDados();
            const dias = this.gerarDiasMesSelecionado();
            const saldoTexto = document.getElementById("saldo-acumulado")?.textContent || "00:00";

            const linhasCorpo = [
                [
                    { text: "Data", style: "tableHeader" },
                    { text: "1ª Ent.", style: "tableHeader" },
                    { text: "1ª Saí.", style: "tableHeader" },
                    { text: "2ª Ent.", style: "tableHeader" },
                    { text: "2ª Saí.", style: "tableHeader" },
                    { text: "Saldo", style: "tableHeader" }
                ]
            ];

            const hojeStr = `${dataAtual.getFullYear()}-${String(dataAtual.getMonth() + 1).padStart(2, '0')}-${String(dataAtual.getDate()).padStart(2, '0')}`;

            dias.forEach(diaStr => {
                const dataFormatada = diaStr.split('-').reverse().slice(0, 2).join('/');
                let registro = dados[diaStr];

                // Garante que a marcação de falta de dias anteriores seja incluída de forma consistente no PDF
                if (diaStr < hojeStr) {
                    if (!registro || (!registro.e1 && !registro.justificativa)) {
                        registro = { ...registro, faltaMarcacao: true };
                    }
                }

                let e1 = "-", s1 = "-", e2 = "-", s2 = "-", saldo = "00:00";
                let corSaldo = "#2c3e50";
                let colSpanText = null;
                let colSpanColor = "#2c3e50";

                if (registro) {
                    if (registro.justificativa) {
                        colSpanText = registro.justificativa;
                        colSpanColor = "#6c757d";
                        if (registro.justificativa === 'Falta') {
                            saldo = `-${this.model.minutosParaTexto(this.jornadaPadrao)}`;
                            corSaldo = "#dc3545";
                        } else {
                            saldo = "00:00";
                        }
                    } else if (registro.faltaMarcacao) {
                        colSpanText = "Falta de Marcação";
                        colSpanColor = "#dc3545";
                        saldo = "00:00";
                    } else {
                        e1 = registro.e1 || "-";
                        s1 = registro.s1 || "-";
                        e2 = registro.e2 || "-";
                        s2 = registro.s2 || "-";
                        
                        if (registro.saldoTexto) {
                            saldo = registro.saldoTexto;
                            if (registro.saldoDiario > 0) corSaldo = "#27ae60";
                            else if (registro.saldoDiario < 0) corSaldo = "#dc3545";
                        }
                    }
                }

                if (colSpanText) {
                    linhasCorpo.push([
                        { text: dataFormatada, style: "tableCell" },
                        { text: colSpanText, style: "tableCellBold", color: colSpanColor, colSpan: 4 },
                        {}, {}, {}, // placeholders necessários para o colSpan
                        { text: saldo, style: "tableCellBold", color: corSaldo }
                    ]);
                } else {
                    linhasCorpo.push([
                        { text: dataFormatada, style: "tableCell" },
                        { text: e1, style: "tableCell" },
                        { text: s1, style: "tableCell" },
                        { text: e2, style: "tableCell" },
                        { text: s2, style: "tableCell" },
                        { text: saldo, style: "tableCellBold", color: corSaldo }
                    ]);
                }
            });

            const docDefinition = {
                pageOrientation: 'portrait',
                pageSize: 'A4',
                pageMargins: [40, 40, 40, 40],
                content: [
                    { text: "Ponto Eletrônico", style: "header" },
                    { text: "Relatório Mensal de Folha de Ponto", style: "subtitle" },
                    { canvas: [{ type: 'line', x1: 0, y1: 5, x2: 515, y2: 5, lineWidth: 1.5, color: '#2c3e50' }] },
                    {
                        columns: [
                            { text: `Competência: ${nomeMes.toUpperCase()} / ${anoAtual}`, style: "metaText" },
                            { text: `Emissão: ${dataAtual.toLocaleDateString('pt-BR')}`, style: "metaTextRight" }
                        ],
                        margin: [0, 10, 0, 20]
                    },
                    {
                        style: "tableExample",
                        table: {
                            headerRows: 1,
                            widths: ['15%', '17%', '17%', '17%', '17%', '17%'],
                            body: linhasCorpo
                        },
                        layout: {
                            hLineWidth: function (i, node) { return (i === 0 || i === node.table.body.length) ? 1.5 : 0.5; },
                            vLineWidth: function () { return 0; },
                            hLineColor: function (i, node) { return (i === 0 || i === node.table.body.length) ? '#2c3e50' : '#e2e8f0'; },
                            paddingTop: function() { return 6; },
                            paddingBottom: function() { return 6; },
                            fillColor: function (rowIndex) {
                                if (rowIndex === 0) return "#2c3e50";
                                return (rowIndex % 2 === 0) ? "#f8fafc" : null;
                            }
                        }
                    },
                    {
                        text: [
                            { text: "Saldo Acumulado do Mês:  ", bold: true, fontSize: 12, color: "#2c3e50" },
                            { text: saldoTexto, bold: true, fontSize: 14, color: saldoTexto.startsWith('-') ? '#dc3545' : '#27ae60' }
                        ],
                        alignment: "right",
                        margin: [0, 15, 0, 0]
                    }
                ],
                styles: {
                    header: { fontSize: 22, bold: true, color: "#2c3e50", letterSpacing: 0.5 },
                    subtitle: { fontSize: 12, color: "#7f8c8d", margin: [0, 2, 0, 5] },
                    metaText: { fontSize: 10, color: "#34495e", bold: true },
                    metaTextRight: { fontSize: 10, color: "#7f8c8d", alignment: "right" },
                    tableHeader: { bold: true, fontSize: 10, color: "white", alignment: "center", margin: [0, 4, 0, 4] },
                    tableCell: { fontSize: 10, alignment: "center", color: "#2c3e50" },
                    tableCellBold: { fontSize: 10, alignment: "center", bold: true },
                    tableExample: { margin: [0, 5, 0, 15] }
                }
            };

            pdfMake.createPdf(docDefinition).download(nomeArquivo);

        } catch (erro) {
            alert("Erro ao formatar o PDF: " + erro.message);
        }
    }
}
