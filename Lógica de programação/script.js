const questions = [
  {
    topic: "VARIÁVEIS",
    level: "COMEÇANDO",
    q: "Uma variável serve para quê?",
    context: "Pense nela como um espaço com nome onde o programa guarda uma informação.",
    options: [
      "Guardar valores para usar no código",
      "Criar páginas automaticamente",
      "Fazer o computador desligar",
      "Conectar o site à internet"
    ],
    answer: 0,
    explain: "Uma variável armazena um dado que o programa pode consultar ou alterar durante a execução."
  },
  {
    topic: "VARIÁVEIS",
    level: "COMEÇANDO",
    q: "Qual declaração permite mudar o valor depois?",
    context: "Escolha a forma adequada para uma informação que pode ser atualizada.",
    options: [
      "const idade = 16",
      "let idade = 16",
      "function idade()",
      "if idade"
    ],
    answer: 1,
    explain: "let permite atribuir um novo valor à variável. const não permite reatribuição."
  },
  {
    topic: "TIPOS DE DADOS",
    level: "COMEÇANDO",
    q: "Qual alternativa é uma string?",
    context: "Strings são textos. Repare nas aspas.",
    options: ["28", "false", '"Olá, pessoal!"', "undefined"],
    answer: 2,
    explain: '"Olá, pessoal!" é texto entre aspas, portanto é uma string. 28 é number e false é boolean.'
  },
  {
    topic: "TIPOS DE DADOS",
    level: "COMEÇANDO",
    q: "Qual destes valores é booleano?",
    context: "Booleanos representam apenas dois estados lógicos.",
    options: ['"true"', "0", "true", "'false'"],
    answer: 2,
    explain: "true sem aspas é um booleano. Com aspas, seria uma string."
  },
  {
    topic: "OPERADORES",
    level: "COMEÇANDO",
    q: "Qual símbolo atribui um valor a uma variável?",
    context: "Não confunda atribuição com comparação.",
    options: ["===", "=", "!=", "&&"],
    answer: 1,
    explain: "O sinal = atribui. Já === compara valor e tipo."
  },
  {
    topic: "OPERADORES",
    level: "PRATICANDO",
    q: "Quanto vale esta expressão?",
    context: "A multiplicação acontece antes da adição.",
    code: "8 + 4 * 2",
    options: ["24", "16", "20", "12"],
    answer: 1,
    explain: "Primeiro 4 × 2 = 8. Depois 8 + 8 = 16."
  },
  {
    topic: "OPERADORES",
    level: "PRATICANDO",
    q: "O que a comparação retorna?",
    context: "O operador === compara valor e tipo, sem conversão automática.",
    code: "5 === '5'",
    options: ["true", "false", "5", "undefined"],
    answer: 1,
    explain: "Um lado é number e o outro é string. Como os tipos são diferentes, o resultado é false."
  },
  {
    topic: "OPERADORES",
    level: "PRATICANDO",
    q: "Qual operador representa E (AND)?",
    context: "As duas condições precisam ser verdadeiras.",
    options: ["||", "!", "&&", "%"],
    answer: 2,
    explain: "&& representa E lógico. || representa OU e ! inverte o valor lógico."
  },
  {
    topic: "OPERADORES",
    level: "PRATICANDO",
    q: "O que o operador % calcula?",
    context: "É muito usado para descobrir se um número é par ou ímpar.",
    options: [
      "O resto da divisão",
      "A multiplicação",
      "A raiz quadrada",
      "A porcentagem"
    ],
    answer: 0,
    explain: "10 % 3 resulta em 1, porque esse é o resto da divisão."
  },
  {
    topic: "DECISÕES",
    level: "COMEÇANDO",
    q: "Para que serve o if?",
    context: "Programas precisam escolher caminhos de acordo com situações.",
    options: [
      "Repetir um comando",
      "Testar uma condição",
      "Guardar vários dados",
      "Criar uma função"
    ],
    answer: 1,
    explain: "if executa um bloco quando a condição informada é verdadeira."
  },
  {
    topic: "DECISÕES",
    level: "COMEÇANDO",
    q: "Quando o else acontece?",
    context: "Considere uma estrutura if e else, sem outras condições.",
    options: [
      "Quando a condição do if é falsa",
      "Antes do if",
      "Sempre que o programa inicia",
      "Quando uma variável é criada"
    ],
    answer: 0,
    explain: "else é o caminho alternativo: roda quando a condição do if é falsa."
  },
  {
    topic: "DECISÕES",
    level: "PRATICANDO",
    q: "Qual mensagem aparece no console?",
    context: "A idade é 17. Leia a condição com atenção.",
    code: `let idade = 17;
if (idade >= 18) {
  console.log("Maior");
} else {
  console.log("Menor");
}`,
    options: ["Maior", "Menor", "17", "Nenhuma mensagem"],
    answer: 1,
    explain: '17 não é maior ou igual a 18. Por isso, o bloco else mostra "Menor".'
  },
  {
    topic: "DECISÕES",
    level: "DESAFIO",
    q: "Qual estrutura testa várias alternativas em sequência?",
    context: "Você precisa verificar uma condição, depois outra, e por fim ter um caminho padrão.",
    options: [
      "for / while",
      "if / else if / else",
      "push / pop",
      "console.log"
    ],
    answer: 1,
    explain: "if, else if e else organizam caminhos alternativos. O primeiro teste verdadeiro é executado."
  },
  {
    topic: "REPETIÇÃO",
    level: "COMEÇANDO",
    q: "Para que serve um laço de repetição?",
    context: "Imagine que você precise mostrar uma mensagem dez vezes.",
    options: [
      "Repetir instruções",
      "Criar uma variável",
      "Comparar textos",
      "Estilizar um botão"
    ],
    answer: 0,
    explain: "Laços como for e while repetem instruções sem precisar escrever o mesmo código várias vezes."
  },
  {
    topic: "REPETIÇÃO",
    level: "PRATICANDO",
    q: "Quantas vezes aparece a palavra 'Oi'?",
    context: "A contagem começa em zero e vai até antes de 3.",
    code: `for (let i = 0; i < 3; i++) {
  console.log("Oi");
}`,
    options: [
      "2 vezes",
      "3 vezes",
      "4 vezes",
      "Infinitas vezes"
    ],
    answer: 1,
    explain: "O laço roda com i = 0, 1 e 2. São três execuções."
  },
  {
    topic: "REPETIÇÃO",
    level: "DESAFIO",
    q: "O que acontece se um while nunca receber uma condição falsa?",
    context: "Considere que não exista break nem outra forma de interromper o laço.",
    options: [
      "Executa uma vez",
      "O JavaScript encerra sozinho",
      "Pode entrar em loop infinito",
      "Apaga a variável"
    ],
    answer: 2,
    explain: "Se a condição continuar verdadeira, o while continua repetindo. Isso é um loop infinito."
  },
  {
    topic: "REPETIÇÃO",
    level: "DESAFIO",
    q: "Qual valor será exibido?",
    context: "A variável total acumula os valores de i.",
    code: `let total = 0;
for (let i = 1; i <= 4; i++) {
  total += i;
}
console.log(total);`,
    options: ["4", "6", "10", "15"],
    answer: 2,
    explain: "O programa soma 1 + 2 + 3 + 4. O resultado é 10."
  },
  {
    topic: "LISTAS",
    level: "COMEÇANDO",
    q: "O que é um array?",
    context: "É útil quando precisamos guardar vários dados relacionados.",
    options: [
      "Uma coleção ordenada de valores",
      "Uma condição",
      "Um tipo de comentário",
      "Um operador matemático"
    ],
    answer: 0,
    explain: "Array é uma estrutura que guarda vários elementos, acessados por índices."
  },
  {
    topic: "LISTAS",
    level: "COMEÇANDO",
    q: "Como acessar o primeiro item de frutas?",
    context: "Em JavaScript, o índice inicial de um array é zero.",
    code: 'const frutas = ["uva", "maçã", "pera"];',
    options: [
      "frutas[1]",
      "frutas[0]",
      "frutas.first()",
      "frutas[-1]"
    ],
    answer: 1,
    explain: "O primeiro elemento está no índice 0. O segundo, no índice 1."
  },
  {
    topic: "LISTAS",
    level: "PRATICANDO",
    q: "Qual método adiciona um item no final do array?",
    context: "Você já tem uma lista e quer colocar mais um elemento nela.",
    options: [
      "pop()",
      "shift()",
      "push()",
      "slice()"
    ],
    answer: 2,
    explain: "push() adiciona elementos no final. pop() remove o último."
  },
  {
    topic: "LISTAS",
    level: "DESAFIO",
    q: "O que será exibido?",
    context: "Observe o método utilizado antes do console.log.",
    code: `const numeros = [10, 20, 30];
numeros.pop();
console.log(numeros);`,
    options: [
      "[10, 20, 30]",
      "[20, 30]",
      "[10, 20]",
      "[10, 30]"
    ],
    answer: 2,
    explain: "pop() remove o último item. O array fica [10, 20]."
  }
];

let index = 0;
let points = 0;
let streak = 0;
let bestStreak = 0;
let correct = 0;
let mistakes = [];

const $ = id => document.getElementById(id);
const letters = ["A", "B", "C", "D"];

function show(id) {
  $(id).classList.remove("hidden");
}

function hide(id) {
  $(id).classList.add("hidden");
}

function startGame() {
  index = 0;
  points = 0;
  streak = 0;
  bestStreak = 0;
  correct = 0;
  mistakes = [];

  $("points").textContent = "0";
  $("streak").textContent = "0";

  hide("welcome");
  hide("finish");
  show("game");

  renderQuestion();
}

function renderQuestion() {
  const q = questions[index];

  $("stage-label").textContent =
    `FASE ${String(index + 1).padStart(2, "0")} / ${questions.length}`;

  $("topic-label").textContent = q.topic;
  $("progress").style.width = `${index / questions.length * 100}%`;
  $("challenge-number").textContent = String(index + 1).padStart(2, "0");
  $("difficulty").textContent = q.level;
  $("question").textContent = q.q;
  $("context").textContent = q.context;

  $("code").textContent = q.code || "";
  $("code").classList.toggle("hidden", !q.code);

  $("answers").innerHTML = "";
  $("feedback").className = "feedback hidden";
  $("continue").disabled = true;
  $("hint").textContent = "Escolha uma alternativa para continuar.";

  q.options.forEach((option, i) => {
    const button = document.createElement("button");

    button.className = "answer";
    button.innerHTML = `
      <span class="answer-key">${letters[i]}</span>
      <span class="answer-text"></span>
    `;

    button.querySelector(".answer-text").textContent = option;
    button.addEventListener("click", () => choose(i));

    $("answers").appendChild(button);
  });
}

function choose(choice) {
  const q = questions[index];
  const buttons = [...document.querySelectorAll(".answer")];

  if (buttons.some(button => button.disabled)) {
    return;
  }

  buttons.forEach((button, i) => {
    button.disabled = true;

    if (i === q.answer) {
      button.classList.add("correct");
    }
  });

  const feedback = $("feedback");

  if (choice === q.answer) {
    points += 10;
    correct++;
    streak++;

    bestStreak = Math.max(bestStreak, streak);

    $("feedback-icon").textContent = "✓";
    $("feedback-title").textContent = "Boa! Você acertou.";

    feedback.classList.remove("wrong");
  } else {
    streak = 0;
    mistakes.push(q.topic);

    buttons[choice].classList.add("incorrect");

    $("feedback-icon").textContent = "↗";
    $("feedback-title").textContent = "Quase. Veja o caminho correto.";

    feedback.classList.add("wrong");
  }

  $("feedback-text").textContent = q.explain;

  $("points").textContent = points;
  $("streak").textContent = streak;

  $("hint").textContent =
    choice === q.answer
      ? "Sequência de acertos atualizada."
      : "Aprender também faz parte do jogo.";

  $("continue").disabled = false;

  $("continue").innerHTML =
    index === questions.length - 1
      ? 'Ver resultado <span>→</span>'
      : 'Próximo desafio <span>→</span>';

  show("feedback");
}

function nextQuestion() {
  index++;

  if (index < questions.length) {
    renderQuestion();
    return;
  }

  finishGame();
}

function finishGame() {
  hide("game");
  show("finish");

  const rate = Math.round(correct / questions.length * 100);

  $("final-points").textContent = points;
  $("correct-count").textContent = `${correct}/${questions.length}`;
  $("accuracy").textContent = `${rate}%`;
  $("best-streak").textContent = bestStreak;

  $("finish-title").textContent =
    rate >= 90
      ? "Mandou muito bem."
      : rate >= 70
        ? "Boa partida."
        : rate >= 50
          ? "Você está no caminho."
          : "Toda prática conta.";

  $("finish-copy").textContent =
    rate >= 90
      ? "Você leu os desafios com atenção e mostrou domínio dos fundamentos."
      : rate >= 70
        ? "Você já tem uma boa base. Alguns conceitos ainda merecem uma rodada de prática."
        : "Revise as explicações e tente novamente. A lógica melhora com prática.";

  const unique = [...new Set(mistakes)];

  $("review-box").textContent = unique.length
    ? `Vale revisar: ${unique.join(", ")}.`
    : "Você acertou todos os desafios. Experimente jogar novamente para fixar o conteúdo.";

  $("progress").style.width = "100%";
}

$("start").addEventListener("click", startGame);
$("continue").addEventListener("click", nextQuestion);
$("play-again").addEventListener("click", startGame);

document.addEventListener("keydown", event => {
  if ($("game").classList.contains("hidden")) {
    return;
  }

  if (["1", "2", "3", "4"].includes(event.key)) {
    const button =
      document.querySelectorAll(".answer")[Number(event.key) - 1];

    if (button && !button.disabled) {
      button.click();
    }
  }

  if (event.key === "Enter" && !$("continue").disabled) {
    nextQuestion();
  }
});