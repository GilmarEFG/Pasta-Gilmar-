const cep = document.getElementById("cep");
const rua = document.getElementById("rua");
const bairro = document.getElementById("bairro");
const cidade = document.getElementById("cidade");
const uf = document.getElementById("uf");
const ddd = document.getElementById("ddd");
const aviso = document.getElementById("aviso");
const btnBuscar = document.getElementById("buscar");
const btnLimpar = document.getElementById("limpar");

const camposEndereco = [rua, bairro, cidade, uf, ddd];

function limparEndereco() {
    camposEndereco.forEach(function (campo) {
        campo.value = "";
        campo.classList.remove("preenchido");
    });
}

function preencher(dados) {
    if (dados.erro) {
        aviso.style.color = "#c81e1e";
        aviso.textContent = "CEP não encontrado na base.";
        limparEndereco();
        return;
    }

    rua.value = dados.logradouro || "Não informado";
    bairro.value = dados.bairro || "Não informado";
    cidade.value = dados.localidade || "";
    uf.value = dados.uf || "";
    ddd.value = dados.ddd || "";

    camposEndereco.forEach(function (campo) {
        if (campo.value) {
            campo.classList.add("preenchido");
        }
    });

    aviso.textContent = "";
}

function buscarCEP() {
    const numeros = cep.value.replace(/\D/g, "");

    if (numeros.length !== 8) {
        aviso.style.color = "#c81e1e";
        aviso.textContent = "Digite os 8 números do CEP.";
        limparEndereco();
        return;
    }

    aviso.style.color = "#63635e";
    aviso.textContent = "Consultando base...";

    fetch(`https://viacep.com.br/ws/${numeros}/json/`)
        .then(function (resposta) {
            return resposta.json();
        })
        .then(function (dados) {
            preencher(dados);
        })
        .catch(function () {
            aviso.style.color = "#c81e1e";
            aviso.textContent = "Falha de conexão. Verifique sua internet.";
            limparEndereco();
        });
}

// Máscara automática 00000-000 enquanto digita
cep.addEventListener("input", function () {
    let valor = cep.value.replace(/\D/g, "");
    if (valor.length > 5) {
        valor = valor.slice(0, 5) + "-" + valor.slice(5, 8);
    }
    cep.value = valor;

    // Dispara automaticamente ao completar os 8 dígitos
    if (valor.replace("-", "").length === 8) {
        buscarCEP();
    }
});

// Permite buscar pressionando Enter no campo CEP
cep.addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
        evento.preventDefault();
        buscarCEP();
    }
});

btnBuscar.addEventListener("click", buscarCEP);

btnLimpar.addEventListener("click", function () {
    cep.value = "";
    aviso.textContent = "";
    limparEndereco();
    cep.focus();
});