# Ponto Eletrônico - Vanilla MVC 🕒

Um sistema completo de controle de jornada de trabalho focado em conformidade legal (CLT e LGPD), desenvolvido utilizando o padrão de arquitetura MVC (Model-View-Controller) puramente com tecnologias nativas da web.

## 🎯 Objetivo do Projeto
Oferecer uma ferramenta leve, segura e responsiva para que colaboradores registrem suas marcações de ponto (Entradas e Saídas), gerenciem pendências diárias, calculem automaticamente o saldo de horas acumuladas e exportem relatórios mensais formatados em PDF diretamente pelo navegador do celular ou computador.

## 🏗️ Arquitetura e Estrutura
O projeto adota o padrão **MVC (Model-View-Controller)** de forma rígida para garantir separação de responsabilidades e facilidade de manutenção:

- **Model (`pontoModel.js`):** Gerencia as regras de persistência local dos dados estruturados e do status de conformidade de privacidade.
- **View (`pontoView.js`):** Responsável por escutar as interações do usuário, renderizar tabelas dinâmicas de histórico e controlar elementos visuais.
- **Controller (`pontoController.js`):** Concentra a lógica de negócio, conversão de horários em minutos, processamento de saldos e geração de relatórios.

## 🛠️ Tecnologias Utilizadas
- **HTML5:** Estruturação semântica e acessível.
- **CSS3:** Design responsivo adaptado para dispositivos móveis (*Mobile-First*) e estilização customizada de componentes corporativos.
- **JavaScript (ES6+):** Programação assíncrona, manipulação do DOM e modularização nativa via módulos (`import`/`export`).
- **Web Storage API (`localStorage`):** Persistência segura de dados localmente no cliente.
- **pdfMake (v0.2.7):** Biblioteca externa utilizada para geração automatizada e estilização de documentos PDF diretamente no lado do cliente.

## ⚖️ Conformidade e Recursos Especiais
- **Segurança jurídica (LGPD):** Banner de consentimento explícito integrado que gerencia o ciclo de vida e exclusão programada dos dados em conformidade com as diretrizes de privacidade.
- **Validação Robusta:** Motores de Expressões Regulares (RegEx) para impedir cadastros de horários inválidos.
- **Flexibilidade:** Suporte a inserção de justificativas automáticas como Férias (com propagação por 30 dias), Folgas, Atestados e Faltas.
