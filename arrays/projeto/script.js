let alunos = [];

function cadastrar() {

    let nome = document.getElementById("nome").value.trim();

    if (nome === "") {
        alert("Digite o nome do aluno.");
        return;
    }

    if (alunos.length >= 3) {
        alert("Limite de 3 alunos atingido.");
        return;
    }

    alunos.push(nome);

    document.getElementById("nome").value = "";

    mostrarAlunos();
}

function mostrarAlunos() {

    document.getElementById("aluno1").innerHTML =
        "1 - " + (alunos[0] || "");

    document.getElementById("aluno2").innerHTML =
        "2 - " + (alunos[1] || "");

    document.getElementById("aluno3").innerHTML =
        "3 - " + (alunos[2] || "");
}

function remover() {

    if (alunos.length === 0) {
        alert("Não há alunos para remover.");
        return;
    }

    alunos.pop();

    mostrarAlunos();

    document.getElementById("resultado").innerHTML = "";
}

function quantidade() {

    document.getElementById("resultado").innerHTML =
        "Quantidade de alunos: " + alunos.length;
}