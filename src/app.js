import { PontoModel } from './models/pontoModel.js';
import { PontoView } from './views/pontoView.js';
import { PontoController } from './controllers/pontoController.js'; // Ajustado para corresponder ao arquivo físico

// Inicializa a aplicação assim que a estrutura do HTML estiver pronta
document.addEventListener('DOMContentLoaded', () => {
    const model = new PontoModel();
    const view = new PontoView();
    new PontoController(model, view);
});
