// ELEMENTOS
const input = document.getElementById("input-habito");
const btnCriar = document.getElementById("btn-criar");
const lista = document.querySelector(".lista-habitos");

const telaHabitos = document.querySelector(".seus-habitos");
const telaCriar = document.querySelector(".criar-habito");
const telaProgresso = document.querySelector(".progresso");

const btnProgresso = document.getElementById("btn-progresso");
const btnHabitos = document.getElementById("btn-habitos");
const btnReset = document.getElementById("btn-reset");

const boasVindas = document.getElementById("boas-vindas");


// =============================
// USUÁRIO
// =============================
function carregarUsuario() {
    let nome = localStorage.getItem("usuario");

    if (!nome) {
        nome = prompt("Digite seu nome:");
        localStorage.setItem("usuario", nome);
    }

    boasVindas.textContent = `Bem-vindo, ${nome} 👋`;
}

carregarUsuario();


// =============================
// EVENTOS
// =============================
btnCriar.addEventListener("click", criarHabito);

input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") criarHabito();
});

btnProgresso.addEventListener("click", () => {
    telaHabitos.classList.add("hidden");
    telaCriar.classList.add("hidden");
    telaProgresso.classList.remove("hidden");
    atualizarProgresso();
});

btnHabitos.addEventListener("click", () => {
    telaHabitos.classList.remove("hidden");
    telaCriar.classList.remove("hidden");
    telaProgresso.classList.add("hidden");
});

// RESET
btnReset.addEventListener("click", () => {
    if (!confirm("Apagar TODOS os dados?")) return;

    localStorage.clear();
    location.reload();
});


// =============================
// CRIAR
// =============================
function criarHabito() {
    const nome = input.value.trim();
    if (!nome) return;

    const id = Date.now().toString();

    const dados = {
        nome,
        dias: 0,
        ultimaData: null
    };

    localStorage.setItem(id, JSON.stringify(dados));
    adicionarNaTela(id, dados);
    salvarLista(id);

    input.value = "";
}


// =============================
// UI
// =============================
function adicionarNaTela(id, dados) {
    const div = document.createElement("div");
    div.classList.add("habito");
    div.dataset.id = id;

    div.innerHTML = `
        <div>
            <span>${dados.nome}</span>
            <span class="dias">🔥 ${dados.dias}</span>
        </div>
        <div class="habito-acao">
            <button class="btn-check">✔️</button>
            <button class="btn-delete">🗑️</button>
        </div>
    `;

    const hoje = new Date().toLocaleDateString();
    if (dados.ultimaData === hoje) {
        div.classList.add("feito");
    }

    div.querySelector(".btn-check").addEventListener("click", () => marcar(div));
    aplicarDelete(div.querySelector(".btn-delete"));

    lista.appendChild(div);
}


// =============================
// MARCAR + STREAK INTELIGENTE
// =============================
function marcar(div) {
    const id = div.dataset.id;
    const hoje = new Date().toLocaleDateString();

    let dados = JSON.parse(localStorage.getItem(id));

    if (dados.ultimaData === hoje) return alert("Já fez hoje");

    dados.dias++;
    dados.ultimaData = hoje;

    localStorage.setItem(id, JSON.stringify(dados));

    div.querySelector(".dias").textContent = `🔥 ${dados.dias}`;
    div.classList.add("feito");

    atualizarStreak();

    atualizarProgresso();
}


// =============================
// STREAK INTELIGENTE
// =============================
function atualizarStreak() {

    const hoje = new Date();
    const ontem = new Date();
    ontem.setDate(hoje.getDate() - 1);

    const hojeStr = hoje.toLocaleDateString();
    const ontemStr = ontem.toLocaleDateString();

    let ultimoDia = localStorage.getItem("ultimoDiaGlobal");
    let streak = parseInt(localStorage.getItem("streak")) || 0;

    if (ultimoDia === hojeStr) return;

    if (ultimoDia === ontemStr) {
        streak++;
    } else {
        streak = 1;
    }

    localStorage.setItem("streak", streak);
    localStorage.setItem("ultimoDiaGlobal", hojeStr);
}


// =============================
// DELETE
// =============================
function aplicarDelete(btn) {
    btn.addEventListener("click", () => {
        const div = btn.closest(".habito");
        const id = div.dataset.id;

        div.remove();
        localStorage.removeItem(id);

        let listaIds = JSON.parse(localStorage.getItem("listaHabitos")) || [];
        listaIds = listaIds.filter(i => i !== id);

        localStorage.setItem("listaHabitos", JSON.stringify(listaIds));

        atualizarProgresso();
    });
}


// =============================
// LISTA
// =============================
function salvarLista(id) {
    let listaIds = JSON.parse(localStorage.getItem("listaHabitos")) || [];
    listaIds.push(id);
    localStorage.setItem("listaHabitos", JSON.stringify(listaIds));
}


// =============================
// LOAD
// =============================
function carregar() {
    const listaIds = JSON.parse(localStorage.getItem("listaHabitos")) || [];

    listaIds.forEach(id => {
        const dados = JSON.parse(localStorage.getItem(id));
        adicionarNaTela(id, dados);
    });
}

carregar();


// =============================
// PROGRESSO
// =============================
function atualizarProgresso() {

    const listaIds = JSON.parse(localStorage.getItem("listaHabitos")) || [];

    let feitosHoje = 0;
    let totalDias = 0;

    const hoje = new Date().toLocaleDateString();

    listaIds.forEach(id => {
        const dados = JSON.parse(localStorage.getItem(id));

        if (dados.dias) totalDias += dados.dias;
        if (dados.ultimaData === hoje) feitosHoje++;
    });

    const porcentagem = listaIds.length
        ? Math.round((feitosHoje / listaIds.length) * 100)
        : 0;

    document.getElementById("total-habitos").textContent = listaIds.length;
    document.getElementById("total-dias").textContent = totalDias;
    document.getElementById("streak").textContent =
        localStorage.getItem("streak") || 0;

    document.getElementById("barra").style.width = porcentagem + "%";
    document.getElementById("porcentagem").textContent = porcentagem + "%";
}