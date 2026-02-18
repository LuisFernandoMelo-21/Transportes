// 🔒 Proteção
const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

if (!usuarioLogado) {
    window.location.href = "login.html";
}

// Se NÃO for admin, esconder menus
if (usuarioLogado.tipo !== "admin") {
    document.getElementById("menuCadastro").style.display = "none";
    document.getElementById("menuFuncionarios").style.display = "none";
}

// =====================================================
// LOGIN
// =====================================================
function login() {
    window.location.href = "dashboard.html";
}

function logout() {
    localStorage.removeItem("usuarioLogado");
    window.location.href = "login.html";
}



// =====================================================
// INICIALIZAÇÃO GERAL
// =====================================================
document.addEventListener("DOMContentLoaded", () => {
    inicializarNotas();
    inicializarMotoristas();
    inicializarPagamentos();
    atualizarDashboard();
});

// =====================================================
// UTIL
// =====================================================
function pegarNotas() {
    return JSON.parse(localStorage.getItem("notas")) || [];
}

function salvarNotas(notas) {
    localStorage.setItem("notas", JSON.stringify(notas));
    renderizarGalpao();
    renderizarRota();
    renderizarEntregues();
    atualizarDashboard();
}

function pegarMotoristas() {
    return JSON.parse(localStorage.getItem("motoristas")) || [];
}

// =====================================================
// NOTAS
// =====================================================
function inicializarNotas() {
    const formNota = document.getElementById("formNota");
    if (formNota) formNota.addEventListener("submit", salvarNota);

    renderizarGalpao();
    renderizarRota();
    renderizarEntregues();
}

// ------------------ SALVAR NOTA ------------------
function salvarNota(e) {
    e.preventDefault();

    const numero = document.getElementById("numeroNota").value.trim();
    const cliente = document.getElementById("cliente").value.trim();
    const destino = document.getElementById("destino").value.trim();

    if (!numero || !cliente || !destino) {
        alert("Preencha todos os campos.");
        return;
    }

    const notas = pegarNotas();

    if (notas.some(n => n.numero === numero)) {
        alert("Já existe uma nota com esse número.");
        return;
    }

    notas.push({
        numero,
        cliente,
        destino,
        status: "galpao",
        motorista: null
    });

    salvarNotas(notas);
    e.target.reset();
}

// ------------------ GALPÃO ------------------
function renderizarGalpao() {
    const lista = document.getElementById("listaGalpao");
    if (!lista) return;

    const notas = pegarNotas().filter(n => n.status === "galpao");

    if (notas.length === 0) {
        lista.innerHTML = `<div class="empty">Nenhuma nota no galpão.</div>`;
        return;
    }

    lista.innerHTML = notas.map(nota => criarCard(nota, "rota")).join("");
}

// ------------------ ROTA ------------------
function renderizarRota() {
    const lista = document.getElementById("listaRota");
    if (!lista) return;

    const filtro = document.getElementById("filtroMotorista");
    const motoristaSelecionado = filtro ? filtro.value : "";

    if (filtro && filtro.options.length === 1) {
        pegarMotoristas().forEach(m => {
            const opt = document.createElement("option");
            opt.value = m.nome;
            opt.textContent = m.nome;
            filtro.appendChild(opt);
        });
    }

    const notas = pegarNotas().filter(n =>
        n.status === "rota" &&
        (!motoristaSelecionado || n.motorista === motoristaSelecionado)
    );

    if (notas.length === 0) {
        lista.innerHTML = `<div class="empty">Nenhuma nota em rota.</div>`;
        return;
    }

    lista.innerHTML = notas.map(nota => criarCard(nota, "entregue")).join("");
}

// ------------------ ENTREGUES ------------------
function renderizarEntregues() {
    const lista = document.getElementById("listaEntregues");
    if (!lista) return;

    const notas = pegarNotas().filter(n => n.status === "entregue");

    if (notas.length === 0) {
        lista.innerHTML = `<div class="empty">Nenhuma nota entregue.</div>`;
        return;
    }

    lista.innerHTML = notas.map(nota => `
        <div class="card fade-in">
            <div class="card-top">
                <h3>NF ${nota.numero}</h3>
                <button onclick="excluirNota('${nota.numero}')" class="btn-delete">✖</button>
            </div>
            <p><strong>Cliente:</strong> ${nota.cliente}</p>
            <p><strong>Destino:</strong> ${nota.destino}</p>
           <p><strong>Motorista:</strong> ${nota.motorista || "-"}</p>
<p><strong>Placa:</strong> ${nota.placa || "-"}</p>

            <span class="badge-entregue">Entregue</span>
        </div>
    `).join("");
}

// ------------------ CARD PADRÃO ------------------
function criarCard(nota, proximoStatus) {

    let botao = "";

    if (proximoStatus === "rota") {
        botao = `
            <button onclick="abrirModalMotorista('${nota.numero}')" class="btn btn-rota">
                🚛 Enviar para Rota
            </button>
        `;
    }

    if (proximoStatus === "entregue") {
        botao = `
            <button onclick="mudarStatus('${nota.numero}','entregue')" class="btn btn-entregue">
                ✅ Marcar Entregue
            </button>
        `;
    }

    return `
        <div class="card fade-in">
            <div class="card-top">
                <h3>NF ${nota.numero}</h3>
                <button onclick="excluirNota('${nota.numero}')" class="btn-delete">✖</button>
            </div>
            <p><strong>Cliente:</strong> ${nota.cliente}</p>
            <p><strong>Destino:</strong> ${nota.destino}</p>
          ${nota.motorista ? `
    <p><strong>Motorista:</strong> ${nota.motorista}</p>
    <p><strong>Placa:</strong> ${nota.placa || "-"}</p>
` : ""}

            ${botao}
        </div>
    `;
}

// ------------------ STATUS ------------------
function mudarStatus(numero, status) {
    const notas = pegarNotas();
    const nota = notas.find(n => n.numero === numero);
    if (!nota) return;

    nota.status = status;
    salvarNotas(notas);
}

// ------------------ EXCLUIR NOTA ------------------
function excluirNota(numero) {
    if (!confirm("Tem certeza que deseja excluir essa nota?")) return;

    const notas = pegarNotas().filter(n => n.numero !== numero);
    salvarNotas(notas);
}

// =====================================================
// MODAL MOTORISTA
// =====================================================
let notaSelecionada = null;

function abrirModalMotorista(numero) {

    notaSelecionada = numero;

    const modal = document.getElementById("modalMotorista");
    const selectMotorista = document.getElementById("selectMotorista");
    const selectPlaca = document.getElementById("selectPlaca");

    selectMotorista.innerHTML = `<option value="">Selecione o motorista</option>`;
    selectPlaca.innerHTML = `<option value="">Selecione a placa</option>`;

    const motoristas = pegarMotoristas();

    motoristas.forEach(m => {

        const optMotorista = document.createElement("option");
        optMotorista.value = m.nome;
        optMotorista.textContent = m.nome;
        selectMotorista.appendChild(optMotorista);

        const optPlaca = document.createElement("option");
        optPlaca.value = m.placa;
        optPlaca.textContent = m.placa;
        selectPlaca.appendChild(optPlaca);
    });

    modal.style.display = "flex";
}


function fecharModal() {
    const modal = document.getElementById("modalMotorista");
    if (modal) modal.style.display = "none";
}

function confirmarEnvio() {

    const motorista = document.getElementById("selectMotorista").value;
    const placa = document.getElementById("selectPlaca").value;

    if (!motorista || !placa) {
        alert("Selecione motorista e placa.");
        return;
    }

    const notas = pegarNotas();
    const nota = notas.find(n => n.numero === notaSelecionada);

    if (!nota) return;

    nota.status = "rota";
    nota.motorista = motorista;
    nota.placa = placa;

    salvarNotas(notas);
    fecharModal();
}


// =====================================================
// MOTORISTAS
// =====================================================
function inicializarMotoristas() {

    const form = document.getElementById("formMotorista");
    const lista = document.getElementById("listaMotoristas");
    const busca = document.getElementById("buscarMotorista");

    if (!form || !lista) return;

    form.addEventListener("submit", e => {
        e.preventDefault();

        const nome = document.getElementById("nomeMotorista").value.trim();
        const placa = document.getElementById("placa").value.trim();
        const tipoVeiculo = document.getElementById("tipoVeiculo").value;

        if (!nome || !placa || !tipoVeiculo) {
            alert("Preencha todos os campos.");
            return;
        }

        const motoristas = pegarMotoristas();
        motoristas.push({ nome, placa, tipoVeiculo });

        localStorage.setItem("motoristas", JSON.stringify(motoristas));
        form.reset();
        inicializarMotoristas();
    });

    if (busca) {
        busca.addEventListener("input", e => {
            renderizarMotoristas(e.target.value);
        });
    }

    renderizarMotoristas();
}

function renderizarMotoristas(filtro = "") {

    const lista = document.getElementById("listaMotoristas");
    if (!lista) return;

    const texto = filtro.toLowerCase();

    const filtrados = pegarMotoristas().filter(m =>
        m.nome.toLowerCase().includes(texto) ||
        m.placa.toLowerCase().includes(texto) ||
        m.tipoVeiculo.toLowerCase().includes(texto)
    );

    lista.innerHTML = filtrados.length === 0
        ? `<div class="empty">Nenhum motorista encontrado.</div>`
        : filtrados.map((m, i) => `
            <div class="card fade-in">
                <div class="card-top">
                    <h3>${m.nome}</h3>
                    <button onclick="excluirMotorista(${i})" class="btn-delete">✖</button>
                </div>
                <p><strong>Placa:</strong> ${m.placa}</p>
                <p><strong>Veículo:</strong> ${m.tipoVeiculo}</p>
            </div>
        `).join("");
}

function excluirMotorista(index) {

    if (!confirm("Deseja realmente excluir este motorista?")) return;

    const motoristas = pegarMotoristas();
    motoristas.splice(index, 1);

    localStorage.setItem("motoristas", JSON.stringify(motoristas));
    renderizarMotoristas();
}

// =====================================================
// DASHBOARD
// =====================================================
function atualizarDashboard() {

    const notas = pegarNotas();

    const totalGalpao = notas.filter(n => n.status === "galpao").length;
    const totalRota = notas.filter(n => n.status === "rota").length;
    const totalEntregues = notas.filter(n => n.status === "entregue").length;

    const galpaoEl = document.getElementById("totalgalpao");
    const rotaEl = document.getElementById("totalrota");
    const entreguesEl = document.getElementById("totalentregues");

    if (galpaoEl) galpaoEl.textContent = totalGalpao;
    if (rotaEl) rotaEl.textContent = totalRota;
    if (entreguesEl) entreguesEl.textContent = totalEntregues;
}

// =====================================================
// PAGAMENTOS COMPLETO PROFISSIONAL
// =====================================================

function inicializarPagamentos() {

    const form = document.getElementById("formPagamento");
    const busca = document.getElementById("buscarCte");
    const filtroMes = document.getElementById("filtroMes");

    if (!form) return;

    renderizarPagamentos();

    form.addEventListener("submit", e => {
        e.preventDefault();

        const nomeMotorista = document.getElementById("nomeMotoristaPagamento").value.trim();
        const numeroCte = document.getElementById("numeroCte").value.trim();
        const frete = parseFloat(document.getElementById("frete").value) || 0;
        const descarga = parseFloat(document.getElementById("descarga").value) || 0;
        const reentrega = parseFloat(document.getElementById("reentrega").value) || 0;
        const diaria = parseFloat(document.getElementById("diaria").value) || 0;

        if (!nomeMotorista || !numeroCte) {
            alert("Preencha motorista e CT-e");
            return;
        }

        const total = frete + descarga + reentrega + diaria;

        const pagamentos = JSON.parse(localStorage.getItem("pagamentos")) || [];

        pagamentos.push({
            id: Date.now(),
            nomeMotorista,
            numeroCte,
            total,
            status: "pendente",
            data: new Date().toISOString()
        });

        localStorage.setItem("pagamentos", JSON.stringify(pagamentos));
        form.reset();
        renderizarPagamentos();
    });

    if (busca) {
        busca.addEventListener("input", () => {
            renderizarPagamentos();
        });
    }

    if (filtroMes) {
        filtroMes.addEventListener("change", () => {
            renderizarPagamentos();
        });
    }
}

// =====================
// RENDERIZAR
// =====================

function renderizarPagamentos() {

    const listaPendentes = document.getElementById("listaPendentes");
    const listaPagos = document.getElementById("listaPagos");
    const totalPendenteEl = document.getElementById("totalPendente");
    const totalPagoEl = document.getElementById("totalPago");
    const busca = document.getElementById("buscarCte")?.value.toLowerCase() || "";
    const filtroMes = document.getElementById("filtroMes")?.value || "";

    const pagamentos = JSON.parse(localStorage.getItem("pagamentos")) || [];

    if (!listaPendentes || !listaPagos) return;

    listaPendentes.innerHTML = "";
    listaPagos.innerHTML = "";

    let totalPendente = 0;
    let totalPago = 0;

    // FILTRO
    const filtrados = pagamentos.filter(p => {

        const numero = (p.numeroCte || "").toString().toLowerCase();

        // PROTEÇÃO PARA PAGAMENTOS ANTIGOS SEM DATA
        const dataPagamento = p.data ? new Date(p.data) : new Date();
        const mesPagamento = dataPagamento.getMonth() + 1;

        const filtroMesOk = !filtroMes || mesPagamento == filtroMes;
        const filtroBuscaOk = numero.includes(busca);

        return filtroMesOk && filtroBuscaOk;
    });

    // AGRUPAR POR MOTORISTA E STATUS
    const grupos = {};

    filtrados.forEach(p => {

        const chave = p.nomeMotorista + "_" + p.status;

        if (!grupos[chave]) {
            grupos[chave] = [];
        }

        grupos[chave].push(p);
    });

    Object.keys(grupos).forEach(chave => {

        const pagamentosMotorista = grupos[chave];
        const motorista = pagamentosMotorista[0].nomeMotorista;
        const status = pagamentosMotorista[0].status;

        let totalMotorista = 0;

        let bloco = `
            <tr class="grupo-header">
                <td colspan="6">
                    <strong>${motorista}</strong>
                </td>
            </tr>
        `;

        pagamentosMotorista.forEach(p => {

            totalMotorista += p.total;

            const dataFormatada = p.data
                ? new Date(p.data).toLocaleDateString("pt-BR")
                : "-";

            bloco += `
                <tr>
                    <td></td>
                    <td><strong>${p.numeroCte}</strong></td>
                    <td>${dataFormatada}</td>
                    <td>R$ ${p.total.toFixed(2)}</td>
                    <td>
                        <span class="status-badge ${p.status}">
                            ${p.status === "pendente" ? "Pendente" : "Pago"}
                        </span>
                    </td>
                    <td>
                        <button class="btn-status ${p.status}" onclick="mudarStatusPagamento(${p.id})">
                            ${p.status === "pendente" ? "Marcar Pago" : "Reabrir"}
                        </button>
                        <button class="btn-excluir" onclick="excluirPagamento(${p.id})">
                            Excluir
                        </button>
                    </td>
                </tr>
            `;
        });

        bloco += `
            <tr class="grupo-total">
                <td colspan="6">
                    Total ${motorista}: <strong>R$ ${totalMotorista.toFixed(2)}</strong>
                </td>
            </tr>
        `;

        if (status === "pendente") {
            totalPendente += totalMotorista;
            listaPendentes.innerHTML += bloco;
        } else {
            totalPago += totalMotorista;
            listaPagos.innerHTML += bloco;
        }
    });

    totalPendenteEl.textContent = `R$ ${totalPendente.toFixed(2)}`;
    totalPagoEl.textContent = `R$ ${totalPago.toFixed(2)}`;
}


    // AGRUPAR POR MOTORISTA
    const agrupado = {};

    filtrados.forEach(p => {
        if (!agrupado[p.nomeMotorista]) {
            agrupado[p.nomeMotorista] = [];
        }
        agrupado[p.nomeMotorista].push(p);
    });

    Object.keys(agrupado).forEach(motorista => {

        const pagamentosMotorista = agrupado[motorista];

        pagamentosMotorista.forEach(p => {

            const linha = `
                <tr class="${p.status}">
                    <td>${p.nomeMotorista}</td>
                    <td><strong>${p.numeroCte}</strong></td>
                    <td>R$ ${p.total.toFixed(2)}</td>
                    <td>
                        <span class="status-badge ${p.status}">
                            ${p.status === "pendente" ? "Pendente" : "Pago"}
                        </span>
                    </td>
                    <td>
                        <button class="btn-status ${p.status}" onclick="mudarStatusPagamento(${p.id})">
                            ${p.status === "pendente" ? "Marcar Pago" : "Reabrir"}
                        </button>
                        <button class="btn-excluir" onclick="excluirPagamento(${p.id})">
                            Excluir
                        </button>
                    </td>
                </tr>
            `;

            if (p.status === "pendente") {
                totalPendente += p.total;
                listaPendentes.innerHTML += linha;
            } else {
                totalPago += p.total;
                listaPagos.innerHTML += linha;
            }
        });
    });

    totalPendenteEl.textContent = `R$ ${totalPendente.toFixed(2)}`;
    totalPagoEl.textContent = `R$ ${totalPago.toFixed(2)}`;


// =====================
// STATUS
// =====================

function mudarStatusPagamento(id) {

    const pagamentos = JSON.parse(localStorage.getItem("pagamentos")) || [];
    const pagamento = pagamentos.find(p => p.id === id);

    if (!pagamento) return;

    pagamento.status = pagamento.status === "pendente" ? "pago" : "pendente";

    localStorage.setItem("pagamentos", JSON.stringify(pagamentos));
    renderizarPagamentos();
}

// =====================
// EXCLUIR
// =====================

function excluirPagamento(id) {

    if (!confirm("Deseja excluir este pagamento?")) return;

    const pagamentos = JSON.parse(localStorage.getItem("pagamentos")) || [];
    const novos = pagamentos.filter(p => p.id !== id);

    localStorage.setItem("pagamentos", JSON.stringify(novos));
    renderizarPagamentos();
}

// =====================
// EXPORTAR PDF
// =====================

function exportarPDF() {
    window.print();
}
