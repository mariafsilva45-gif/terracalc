/* =========================================================
   1. MENU RESPONSIVO (INTERAÇÃO MOBILE)
   ========================================================= */
const menuToggle = document.getElementById('menu-toggle');
const menu = document.getElementById('menu');

menuToggle.addEventListener('click', () => {
    menu.classList.toggle('ativo');
});

// Fecha o menu ao clicar em qualquer link no celular
document.querySelectorAll('.menu a').forEach(link => {
    link.addEventListener('click', () => {
        menu.classList.remove('ativo');
    });
});


/* =========================================================
   2. FUNCIONALIDADE 1: SIMULADOR DE PLANEJAMENTO DE SAFRA
   ========================================================= */
const formSimulador = document.getElementById('form-simulador');
const resultadoSimulador = document.getElementById('resultado-simulador');

// Parâmetros técnicos médios por hectare para cálculo
const parametrosCulturas = {
    soja: {
        nome: 'Soja',
        sementesPorHa: 60,      // kg/ha
        aduboPorHa: 350,        // kg/ha (NPK)
        custoBaseHa: 3800       // R$/ha
    },
    milho: {
        nome: 'Milho Safrinha',
        sementesPorHa: 20,      // kg/ha (aprox. 1 saco de 60 mil sementes)
        aduboPorHa: 400,        // kg/ha
        custoBaseHa: 4200       // R$/ha
    },
    algodao: {
        nome: 'Algodão',
        sementesPorHa: 15,      // kg/ha
        aduboPorHa: 550,        // kg/ha
        custoBaseHa: 9500       // R$/ha
    },
    trigo: {
        nome: 'Trigo',
        sementesPorHa: 140,     // kg/ha
        aduboPorHa: 280,        // kg/ha
        custoBaseHa: 2900       // R$/ha
    }
};

formSimulador.addEventListener('submit', function(event) {
    event.preventDefault(); // Evita recarregar a página

    const culturaSelecionada = document.getElementById('cultura').value;
    const areaHa = parseFloat(document.getElementById('area').value);
    const nivelTec = document.getElementById('nivel-tecnologia').value;

    if (isNaN(areaHa) || areaHa <= 0) {
        alert('Por favor, informe uma área válida em hectares.');
        return;
    }

    const dados = parametrosCulturas[culturaSelecionada];
    const fatorTecnologia = nivelTec === 'alto' ? 1.2 : 1.0;

    // Cálculos agronômicos
    const totalSementes = (dados.sementesPorHa * areaHa * fatorTecnologia).toLocaleString('pt-BR');
    const totalAduboTon = ((dados.aduboPorHa * areaHa * fatorTecnologia) / 1000).toFixed(2);
    const investimentoTotal = (dados.custoBaseHa * areaHa * fatorTecnologia).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

    // Atualiza o HTML com o relatório técnico
    resultadoSimulador.innerHTML = `
        <h3>Planejamento: ${dados.nome} (${areaHa} ha)</h3>
        <div class="resultado-item">
            <span>Demanda de Sementes:</span>
            <strong>${totalSementes} kg</strong>
        </div>
        <div class="resultado-item">
            <span>Fertilizante de Base (NPK):</span>
            <strong>${totalAduboTon} toneladas</strong>
        </div>
        <div class="resultado-item">
            <span>Nível Tecnológico:</span>
            <strong>${nivelTec === 'alto' ? 'Alto Teto (+20%)' : 'Padrão'}</strong>
        </div>
        <div class="resultado-destaque">
            Investimento Operacional Estimado: ${investimentoTotal}
        </div>
    `;
});


/* =========================================================
   3. FUNCIONALIDADE 2: LOJA VIRTUAL (CATÁLOGO, FILTRO E CARRINHO)
   ========================================================= */
const produtos = [
    {
        id: 1,
        nome: 'Semente de Soja Intacta RR2 (Bag 200kg)',
        categoria: 'sementes',
        descricao: 'Alta resistência a lagartas e excelente engalhamento.',
        preco: 1850.00,
        imagem: 'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 2,
        nome: 'Semente de Milho Híbrido VIP3 (Saca 60k)',
        categoria: 'sementes',
        descricao: 'Estabilidade produtiva e tolerância ao estresse hídrico.',
        preco: 920.00,
        imagem: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 3,
        nome: 'Fertilizante NPK 08-28-16 (Tonelada)',
        categoria: 'fertilizantes',
        descricao: 'Formulação granulada de alta solubilidade para arranque.',
        preco: 3450.00,
        imagem: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 4,
        nome: 'Ureia Agrícola Protegida (Tonelada)',
        categoria: 'fertilizantes',
        descricao: '45% de Nitrogênio com inibidor de urease para cobertura.',
        preco: 2980.00,
        imagem: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 5,
        nome: 'Fungicida Sistêmico Triazol + Estrobilurina (5L)',
        categoria: 'defensivos',
        descricao: 'Controle preventivo e curativo de ferrugem asiática e manchas.',
        preco: 640.00,
        imagem: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 6,
        nome: 'Herbicida Seletivo Pós-Emergente (20L)',
        categoria: 'defensivos',
        descricao: 'Amplo espectro de controle de folhas largas e gramíneas.',
        preco: 780.00,
        imagem: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80'
    }
];

const listaProdutosEl = document.getElementById('lista-produtos');
const botoesFiltro = document.querySelectorAll('.btn-filtro');
let carrinho = [];

// Renderiza os produtos na tela conforme a categoria
function exibirProdutos(categoria = 'todos') {
    listaProdutosEl.innerHTML = '';

    const filtrados = categoria === 'todos' 
        ? produtos 
        : produtos.filter(p => p.categoria === categoria);

    filtrados.forEach(produto => {
        const precoFormatado = produto.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

        const card = document.createElement('div');
        card.className = 'card-produto';
        card.innerHTML = `
            <img src="${produto.imagem}" alt="${produto.nome}">
            <div class="produto-info">
                <span class="categoria-tag">${produto.categoria}</span>
                <h3>${produto.nome}</h3>
                <p>${produto.descricao}</p>
                <div class="produto-preco">${precoFormatado}</div>
                <button class="btn btn-primario btn-full" onclick="adicionarAoCarrinho(${produto.id})">
                    + Adicionar ao Pedido
                </button>
            </div>
        `;
        listaProdutosEl.appendChild(card);
    });
}

// Eventos dos botões de filtro
botoesFiltro.forEach(botao => {
    botao.addEventListener('click', () => {
        botoesFiltro.forEach(b => b.classList.remove('ativo'));
        botao.classList.add('ativo');
        exibirProdutos(botao.dataset.categoria);
    });
});

// Funções do Carrinho
function adicionarAoCarrinho(idProduto) {
    const produto = produtos.find(p => p.id === idProduto);
    const itemExistente = carrinho.find(item => item.id === idProduto);

    if (itemExistente) {
        itemExistente.quantidade++;
    } else {
        carrinho.push({ ...produto, quantidade: 1 });
    }

    atualizarCarrinhoUI();
    abrirModalCarrinho();
}

function removerDoCarrinho(idProduto) {
    carrinho = carrinho.filter(item => item.id !== idProduto);
    atualizarCarrinhoUI();
}

function atualizarCarrinhoUI() {
    const itensCarrinhoEl = document.getElementById('itens-carrinho');
    const contadorEl = document.getElementById('contador-carrinho');
    const totalEl = document.getElementById('valor-total-carrinho');

    const totalItens = carrinho.reduce((soma, item) => soma + item.quantidade, 0);
    contadorEl.textContent = totalItens;

    if (carrinho.length === 0) {
        itensCarrinhoEl.innerHTML = '<p class="carrinho-vazio">Seu carrinho está vazio no momento.</p>';
        totalEl.textContent = 'R$ 0,00';
        return;
    }

    itensCarrinhoEl.innerHTML = '';
    let valorTotal = 0;

    carrinho.forEach(item => {
        const subtotal = item.preco * item.quantidade;
        valorTotal += subtotal;

        const divItem = document.createElement('div');
        divItem.className = 'item-carrinho';
        divItem.innerHTML = `
            <div>
                <strong>${item.nome}</strong><br>
                <small>Qtd: ${item.quantidade} x ${item.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</small>
            </div>
            <button class="btn-remover" onclick="removerDoCarrinho(${item.id})">Remover</button>
        `;
        itensCarrinhoEl.appendChild(divItem);
    });

    totalEl.textContent = valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Controle de abertura/fechamento do Modal do Carrinho
const modalCarrinho = document.getElementById('modal-carrinho');
const btnAbrirCarrinho = document.getElementById('btn-abrir-carrinho');
const btnFecharCarrinho = document.getElementById('btn-fechar-carrinho');
const btnFinalizarPedido = document.getElementById('btn-finalizar-pedido');

function abrirModalCarrinho() {
    modalCarrinho.classList.add('aberto');
}

btnAbrirCarrinho.addEventListener('click', abrirModalCarrinho);
btnFecharCarrinho.addEventListener('click', () => modalCarrinho.classList.remove('aberto'));

btnFinalizarPedido.addEventListener('click', () => {
    if (carrinho.length === 0) {
        alert('Adicione pelo menos um insumo antes de finalizar o pedido.');
        return;
    }
    alert('Pedido registrado com sucesso! Um consultor técnico da TerraCalc enviará o romaneio e a fatura por e-mail.');
    carrinho = [];
    atualizarCarrinhoUI();
    modalCarrinho.classList.remove('aberto');
});

// Inicializa a loja exibindo todos os produtos
exibirProdutos();


/* =========================================================
   4. FUNCIONALIDADE 3: VALIDAÇÃO DO FORMULÁRIO DE CONSULTORIA
   ========================================================= */
const formContato = document.getElementById('form-contato');
const feedbackContato = document.getElementById('feedback-contato');

formContato.addEventListener('submit', function(event) {
    event.preventDefault();

    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim();
    const telefone = document.getElementById('telefone').value.trim();
    const mensagem = document.getElementById('mensagem').value.trim();

    // Validação simples dos campos obrigatórios
    if (nome.length < 3) {
        exibirFeedback('Por favor, informe seu nome completo.', 'red');
        return;
    }

    if (!email.includes('@') || !email.includes('.')) {
        exibirFeedback('Por favor, informe um e-mail válido.', 'red');
        return;
    }

    if (telefone.length < 8) {
        exibirFeedback('Por favor, informe um número de telefone/WhatsApp válido.', 'red');
        return;
    }

    if (mensagem.length < 10) {
        exibirFeedback('Descreva brevemente sua demanda técnica ou área de plantio.', 'red');
        return;
    }

    // Sucesso
    exibirFeedback(`Obrigado, ${nome}! Recebemos sua solicitação e responderemos em até 2 horas úteis.`, '#1b4332');
    formContato.reset();
});

function exibirFeedback(texto, cor) {
    feedbackContato.textContent = texto;
    feedbackContato.style.color = cor;
}