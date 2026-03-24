// =============================
// ELEMENTOS PRINCIPAIS
// =============================
const input = document.getElementById("input-habito");
const btnCriar = document.getElementById("btn-criar");
const lista = document.querySelector(".lista-habitos");

// telas
const telaHabitos = document.querySelector(".seus-habitos");
const telaCriar = document.querySelector(".criar-habito");
const telaProgresso = document.querySelector(".progresso");

// botões navegação
const btnProgresso = document.getElementById("btn-progresso");
const btnHabitos = document.getElementById("btn-habitos");


// =============================
// EVENTOS INICIAIS
// =============================

// criar hábito
btnCriar.addEventListener("click", criarHabito);

// enter no input
input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") criarHabito();
});

// navegação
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


// =============================
// CRIAR HÁBITO
// =============================
function criarHabito() {

    const nome = input.value.trim();
    if (!nome) return;

    const id = nome.toLowerCase().replace(/\s+/g, "-");

    // evita duplicados
    if (localStorage.getItem(id)) {
        alert("Esse hábito já existe");
        return;
    }

    const dados = { dias: 0, ultimaData: null };

    localStorage.setItem(id, JSON.stringify(dados));

    adicionarNaTela(nome, id, dados);

    salvarLista(id);

    input.value = "";
}


// =============================
// ADICIONAR NA TELA
// =============================
function adicionarNaTela(nome, id, dados) {

    const div = document.createElement("div");
    div.classList.add("habito");
    div.dataset.id = id;

    div.innerHTML = `
        <div class="habito-info">
            <span>${nome}</span>
            <span class="dias">🔥 ${dados.dias} dias</span>
        </div>
        <div class="habito-acao">
            <button class="btn-check">✔️</button>
            <button class="btn-delete">🗑️</button>
        </div>
    `;

    // botão marcar
    const btnCheck = div.querySelector(".btn-check");
    btnCheck.addEventListener("click", () => marcarHabito(div));

    // botão deletar
    const btnDelete = div.querySelector(".btn-delete");
    aplicarEventoDeletar(btnDelete);

    lista.appendChild(div);
}


// =============================
// MARCAR HÁBITO
// =============================
function marcarHabito(div) {

    const id = div.dataset.id;
    const hoje = new Date().toLocaleDateString();

    let dados = JSON.parse(localStorage.getItem(id));

    if (dados.ultimaData === hoje) {
        alert("Você já marcou hoje");
        return;
    }

    dados.dias++;
    dados.ultimaData = hoje;

    localStorage.setItem(id, JSON.stringify(dados));

    const span = div.querySelector(".dias");
    span.textContent = `🔥 ${dados.dias} dias`;

    div.classList.add("feito");

    atualizarProgresso();
}


// =============================
// DELETAR HÁBITO
// =============================
function aplicarEventoDeletar(botao) {

    botao.addEventListener("click", () => {

        const habito = botao.closest(".habito");
        const id = habito.dataset.id;

        const confirmar = confirm("Deseja apagar esse hábito?");
        if (!confirmar) return;

        // remove da tela
        habito.remove();

        // remove dados do hábito
        localStorage.removeItem(id);

        // remove da lista
        let listaIds = JSON.parse(localStorage.getItem("listaHabitos")) || [];
        listaIds = listaIds.filter(item => item !== id);

        localStorage.setItem("listaHabitos", JSON.stringify(listaIds));

        atualizarProgresso();
    });
}


// =============================
// SALVAR LISTA DE HÁBITOS
// =============================
function salvarLista(id) {

    let listaIds = JSON.parse(localStorage.getItem("listaHabitos")) || [];

    listaIds.push(id);

    localStorage.setItem("listaHabitos", JSON.stringify(listaIds));
}


// =============================
// CARREGAR HÁBITOS SALVOS
// =============================
function carregar() {

    const listaIds = JSON.parse(localStorage.getItem("listaHabitos"));

    if (!listaIds) return;

    listaIds.forEach(id => {

        let dados = JSON.parse(localStorage.getItem(id));

        // compatibilidade com versão antiga
        if (typeof dados === "number") {
            dados = { dias: dados, ultimaData: null };
        }

        const nome = id.replace(/-/g, " ");

        adicionarNaTela(nome, id, dados);
    });
}

carregar();


// =============================
// PROGRESSO
// =============================
function atualizarProgresso() {

    const listaIds = JSON.parse(localStorage.getItem("listaHabitos")) || [];

    let totalDias = 0;

    listaIds.forEach(id => {
        const dados = JSON.parse(localStorage.getItem(id));

        if (dados && dados.dias) {
            totalDias += dados.dias;
        }
    });

    document.getElementById("total-habitos").textContent = listaIds.length;
    document.getElementById("total-dias").textContent = totalDias;
}