/* =====================================================
   O HOSPITAL ABANDONADO
===================================================== */


/* =====================================================
   VARIÁVEIS
===================================================== */

let sanity = 100;

let battery = 100;

let inventory = [];

let clues = [];

let currentScene = "start";

let gameOver = false;


/* =====================================================
   IMAGENS
===================================================== */

const sceneImages = {

    start:
        "imagens/inicio.jpg",

    recepcao:
        "imagens/recepcao.jpg",

    bilhete:
        "imagens/recepcao.jpg",

    corredor:
        "imagens/corredor.jpg",

    emergencia:
        "imagens/corredor.jpg",

    sombra:
        "imagens/corredor.jpg",

    enfermaria:
        "imagens/enfermaria.jpg",

    prontuario:
        "imagens/enfermaria.jpg",

    gavetas:
        "imagens/enfermaria.jpg",

    gerador:
        "imagens/gerador.jpg",

    painel:
        "imagens/gerador.jpg",

    energia:
        "imagens/gerador.jpg",

    subsolo:
        "imagens/subsolo.jpg",

    subsolo_aberto:
        "imagens/subsolo.jpg",

    laboratorio:
        "imagens/laboratorio.jpg",

    documentos:
        "imagens/laboratorio.jpg",

    passagem:
        "imagens/passagem.jpg",

    final_secreto:
        "imagens/passagem.jpg",

    saida:
        "imagens/saida.jpg"
};


/* =====================================================
   MISSÕES
===================================================== */

const missions = {

    inicio:
        "Descubra onde você está.",

    lanterna:
        "Encontre uma lanterna para iluminar os corredores.",

    chave:
        "Procure uma chave para abrir a porta do subsolo.",

    gerador:
        "Encontre o gerador e restaure a energia do hospital.",

    pistas:
        "Encontre pistas sobre o desaparecimento dos pacientes.",

    subsolo:
        "Entre no subsolo e descubra o que está escondido.",

    fuga:
        "Encontre uma saída do hospital.",

    segredo:
        "Você encontrou uma passagem secreta. Descubra para onde ela leva."
};


/* =====================================================
   CENAS
===================================================== */

const scenes = {

    start: {

        text:
            "Você acorda no chão de um hospital abandonado. " +
            "As luzes estão apagadas. O corredor está silencioso. " +
            "Há uma recepção à esquerda e um corredor escuro à frente.",

        choices: [

            {
                text:
                    "🔎 Procurar algo na recepção",

                next:
                    "recepcao"
            },

            {
                text:
                    "🚶 Seguir pelo corredor",

                next:
                    "corredor",

                sanity:
                    -5
            },

            {
                text:
                    "🚪 Tentar abrir a porta de emergência",

                next:
                    "emergencia",

                sanity:
                    -10
            }

        ]
    },


    /* =================================================
       RECEPÇÃO
    ================================================= */

    recepcao: {

        text:
            "Atrás do balcão existe uma gaveta aberta. " +
            "Dentro dela você encontra uma lanterna e um bilhete.",

        item:
            "Lanterna",

        clue:
            "O hospital foi fechado às pressas depois de vários desaparecimentos.",

        choices: [

            {
                text:
                    "🔦 Pegar a lanterna e ler o bilhete",

                next:
                    "bilhete"
            },

            {
                text:
                    "🚶 Deixar tudo e continuar pelo corredor",

                next:
                    "corredor",

                sanity:
                    -5
            }

        ]
    },


    /* =================================================
       BILHETE
    ================================================= */

    bilhete: {

        text:
            "O bilhete diz: 'Se a energia acabar, não vá para o subsolo. " +
            "Eles ainda estão lá.'",

        clue:
            "O bilhete avisa que existe algo no subsolo.",

        choices: [

            {
                text:
                    "🔎 Investigar o corredor",

                next:
                    "corredor"
            },

            {
                text:
                    "⚡ Procurar o gerador",

                next:
                    "gerador"
            }

        ]
    },


    /* =================================================
       CORREDOR
    ================================================= */

    corredor: {

        text:
            "Você chega a um corredor comprido. " +
            "Uma placa indica a enfermaria, o gerador e o subsolo.",

        choices: [

            {
                text:
                    "🏥 Ir para a enfermaria",

                next:
                    "enfermaria"
            },

            {
                text:
                    "⚡ Ir para o gerador",

                next:
                    "gerador"
            },

            {
                text:
                    "⬇️ Tentar entrar no subsolo",

                next:
                    "subsolo",

                sanity:
                    -10
            }

        ]
    },


    /* =================================================
       ENFERMARIA
    ================================================= */

    enfermaria: {

        text:
            "A enfermaria está destruída. " +
            "Há camas antigas espalhadas pelo chão. " +
            "Em uma delas existe um prontuário.",

        clue:
            "Pacientes relatavam ouvir uma voz vindo das paredes.",

        choices: [

            {
                text:
                    "📄 Ler o prontuário",

                next:
                    "prontuario"
            },

            {
                text:
                    "🗄️ Procurar nas gavetas",

                next:
                    "gavetas"
            },

            {
                text:
                    "↩️ Voltar ao corredor",

                next:
                    "corredor"
            }

        ]
    },


    /* =================================================
       PRONTUÁRIO
    ================================================= */

    prontuario: {

        text:
            "O último paciente desapareceu durante a madrugada. " +
            "Seu prontuário termina com uma frase: " +
            "'Ele conhece nossos nomes.'",

        clue:
            "O último paciente desapareceu depois de ouvir uma voz.",

        choices: [

            {
                text:
                    "🔎 Procurar mais pistas",

                next:
                    "gavetas",

                sanity:
                    -5
            },

            {
                text:
                    "↩️ Voltar",

                next:
                    "corredor"
            }

        ]
    },


    /* =================================================
       GAVETAS
    ================================================= */

    gavetas: {

        text:
            "Entre objetos antigos você encontra uma chave enferrujada. " +
            "Ela possui uma pequena etiqueta: SUBSOLO.",

        item:
            "Chave do Subsolo",

        choices: [

            {
                text:
                    "🔑 Guardar a chave",

                next:
                    "corredor"
            }

        ]
    },


    /* =================================================
       GERADOR
    ================================================= */

    gerador: {

        text:
            "Você encontra a sala do gerador. " +
            "A máquina está desligada. " +
            "Existe uma alavanca e um painel antigo.",

        choices: [

            {
                text:
                    "⚡ Acionar a alavanca",

                next:
                    "energia",

                sanity:
                    -5
            },

            {
                text:
                    "🔎 Examinar o painel",

                next:
                    "painel"
            },

            {
                text:
                    "↩️ Sair da sala",

                next:
                    "corredor"
            }

        ]
    },


    /* =================================================
       PAINEL
    ================================================= */

    painel: {

        text:
            "O painel possui três interruptores. " +
            "Um deles está marcado como RESET.",

        choices: [

            {
                text:
                    "🔴 Acionar RESET",

                next:
                    "energia"
            },

            {
                text:
                    "↩️ Não mexer",

                next:
                    "gerador"
            }

        ]
    },


    /* =================================================
       ENERGIA
    ================================================= */

    energia: {

        text:
            "O gerador começa a funcionar. " +
            "As luzes do hospital acendem por alguns segundos. " +
            "Então você escuta uma porta bater no subsolo.",

        choices: [

            {
                text:
                    "⬇️ Investigar o subsolo",

                next:
                    "subsolo"
            },

            {
                text:
                    "🚪 Procurar uma saída",

                next:
                    "saida"
            }

        ]
    },


    /* =================================================
       SUBSOLO
    ================================================= */

    subsolo: {

        text:
            "A porta do subsolo está trancada. " +
            "A fechadura parece combinar com alguma chave.",

        choices: [

            {
                text:
                    "🔑 Usar a Chave do Subsolo",

                next:
                    "subsolo_aberto",

                requires:
                    "Chave do Subsolo"
            },

            {
                text:
                    "↩️ Voltar",

                next:
                    "corredor",

                sanity:
                    -5
            }

        ]
    },


    /* =================================================
       SUBSOLO ABERTO
    ================================================= */

    subsolo_aberto: {

        text:
            "A porta se abre. " +
            "Uma escada desce para uma área escura. " +
            "Nas paredes existem dezenas de nomes.",

        clue:
            "Os nomes pertencem a antigos pacientes do hospital.",

        choices: [

            {
                text:
                    "⬇️ Descer as escadas",

                next:
                    "laboratorio",

                sanity:
                    -10
            },

            {
                text:
                    "↩️ Voltar",

                next:
                    "corredor"
            }

        ]
    },


    /* =================================================
       LABORATÓRIO
    ================================================= */

    laboratorio: {

        text:
            "No final das escadas existe um laboratório secreto. " +
            "Há documentos espalhados e uma estante que parece esconder alguma coisa.",

        clue:
            "O hospital realizava experimentos secretos.",

        choices: [

            {
                text:
                    "📄 Ler os documentos",

                next:
                    "documentos",

                sanity:
                    -5
            },

            {
                text:
                    "🗄️ Mover a estante",

                next:
                    "passagem",

                sanity:
                    -10
            }

        ]
    },


    /* =================================================
       DOCUMENTOS
    ================================================= */

    documentos: {

        text:
            "Os documentos revelam que os desaparecimentos " +
            "não foram acidentes. " +
            "Os pacientes eram envolvidos em experimentos secretos.",

        clue:
            "Você descobriu a verdadeira razão dos desaparecimentos.",

        choices: [

            {
                text:
                    "📄 Guardar os documentos",

                next:
                    "passagem"
            },

            {
                text:
                    "🏃 Fugir do laboratório",

                next:
                    "saida"
            }

        ]
    },


    /* =================================================
       PASSAGEM
    ================================================= */

    passagem: {

        text:
            "Atrás da estante existe uma passagem secreta. " +
            "No final dela há uma porta com uma luz vermelha.",

        choices: [

            {
                text:
                    "🚪 Entrar na passagem",

                next:
                    "final_secreto",

                sanity:
                    -10
            },

            {
                text:
                    "↩️ Voltar",

                next:
                    "laboratorio"
            }

        ]
    },


    /* =================================================
       FINAL SECRETO
    ================================================= */

    final_secreto: {

        text:
            "Você entra em uma sala cheia de monitores. " +
            "As telas mostram imagens do hospital. " +
            "Uma delas mostra você entrando naquela sala.",

        choices: [

            {
                text:
                    "🖥️ Desligar os monitores",

                next:
                    "final_verdade",

                sanity:
                    -15
            },

            {
                text:
                    "🚶 Continuar andando",

                next:
                    "vitoria_secreta",

                sanity:
                    -10
            }

        ]
    },


    /* =================================================
       SAÍDA
    ================================================= */

    saida: {

        text:
            "Você encontra uma saída de emergência. " +
            "O portão está quase aberto e você consegue enxergar a rua.",

        choices: [

            {
                text:
                    "🏃 Abrir o portão e fugir",

                next:
                    "vitoria"
            },

            {
                text:
                    "🔎 Voltar e descobrir a verdade",

                next:
                    "laboratorio",

                sanity:
                    -10
            }

        ]
    },


    /* =================================================
       EMERGÊNCIA
    ================================================= */

    emergencia: {

        text:
            "A porta está trancada. " +
            "Quando você tenta forçá-la, escuta três batidas atrás de você.",

        choices: [

            {
                text:
                    "🏃 Correr",

                next:
                    "corredor",

                sanity:
                    -10
            },

            {
                text:
                    "👀 Virar e olhar",

                next:
                    "sombra",

                sanity:
                    -15
            }

        ]
    },


    /* =================================================
       SOMBRA
    ================================================= */

    sombra: {

        text:
            "Você não vê ninguém. " +
            "Mas uma sombra passa rapidamente pelo corredor.",

        choices: [

            {
                text:
                    "🏃 Voltar para a recepção",

                next:
                    "recepcao",

                sanity:
                    -5
            },

            {
                text:
                    "🚶 Seguir pelo corredor",

                next:
                    "corredor",

                sanity:
                    -10
            }

        ]
    }

};


/* =====================================================
   TROCAR FUNDO
===================================================== */

function changeBackground(sceneId) {

    const background =
        document.getElementById(
            "game-background"
        );

    if (!background) {
        return;
    }

    const image =
        sceneImages[sceneId];

    if (!image) {
        return;
    }

    background.style.backgroundImage =
        `url("${image}")`;
}


/* =====================================================
   MOSTRAR TELA
===================================================== */

function showScreen(screenId) {

    const screens = [

        "title-screen",

        "game-screen",

        "gameover-screen",

        "victory-screen"

    ];


    screens.forEach(id => {

        const element =
            document.getElementById(id);

        if (!element) {
            return;
        }

        element.classList.toggle(
            "hidden",
            id !== screenId
        );

    });
}


/* =====================================================
   INICIAR JOGO
===================================================== */

function startGame() {

    sanity = 100;

    battery = 100;

    inventory = [];

    clues = [];

    currentScene = "start";

    gameOver = false;


    showScreen(
        "game-screen"
    );


    updateInterface();


    setMission(
        "inicio"
    );


    showScene(
        "start"
    );
}


/* =====================================================
   MISSÃO
===================================================== */

function setMission(id) {

    const mission =
        document.getElementById(
            "mission-text"
        );

    if (!mission) {
        return;
    }

    mission.textContent =
        missions[id] ||
        missions.inicio;
}


/* =====================================================
   ADICIONAR ITEM
===================================================== */

function addItem(item) {

    if (
        inventory.includes(item)
    ) {

        return;
    }


    inventory.push(item);


    updateInterface();


    showNotification(
        "🎒 Item encontrado: " +
        item
    );
}


/* =====================================================
   ADICIONAR PISTA
===================================================== */

function addClue(clue) {

    if (
        clues.includes(clue)
    ) {

        return;
    }


    clues.push(clue);


    updateInterface();


    showNotification(
        "🔎 Nova pista encontrada!"
    );
}


/* =====================================================
   NOTIFICAÇÃO
===================================================== */

function showNotification(text) {

    const notification =
        document.createElement(
            "div"
        );


    notification.textContent =
        text;


    notification.style.position =
        "fixed";


    notification.style.top =
        "20px";


    notification.style.right =
        "20px";


    notification.style.padding =
        "15px 20px";


    notification.style.background =
        "#050505";


    notification.style.color =
        "white";


    notification.style.border =
        "1px solid #b00000";


    notification.style.borderRadius =
        "8px";


    notification.style.zIndex =
        "9999";


    document.body.appendChild(
        notification
    );


    setTimeout(() => {

        notification.remove();

    }, 2500);
}


/* =====================================================
   SANIDADE
===================================================== */

function updateSanity(amount) {

    sanity += amount;


    if (sanity > 100) {

        sanity = 100;

    }


    if (sanity < 0) {

        sanity = 0;

    }


    updateInterface();


    if (sanity <= 0) {

        gameOver = true;

        showScreen(
            "gameover-screen"
        );

    }
}


/* =====================================================
   BATERIA
===================================================== */

function useBattery(amount) {

    if (
        !inventory.includes(
            "Lanterna"
        )
    ) {

        return;
    }


    battery -= amount;


    if (battery < 0) {

        battery = 0;

    }


    updateInterface();
}


/* =====================================================
   ATUALIZAR INTERFACE
===================================================== */

function updateInterface() {

    const sanityFill =
        document.getElementById(
            "sanity-fill"
        );

    const sanityNumber =
        document.getElementById(
            "sanity-number"
        );


    const batteryFill =
        document.getElementById(
            "battery-fill"
        );

    const batteryNumber =
        document.getElementById(
            "battery-number"
        );


    const clueNumber =
        document.getElementById(
            "clue-number"
        );


    const itemNumber =
        document.getElementById(
            "item-number"
        );


    if (sanityFill) {

        sanityFill.style.width =
            sanity + "%";

    }


    if (sanityNumber) {

        sanityNumber.textContent =
            sanity + "%";

    }


    if (batteryFill) {

        batteryFill.style.width =
            battery + "%";

    }


    if (batteryNumber) {

        batteryNumber.textContent =
            battery + "%";

    }


    if (clueNumber) {

        clueNumber.textContent =
            clues.length;

    }


    if (itemNumber) {

        itemNumber.textContent =
            inventory.length;

    }


    updateInventory();
}


/* =====================================================
   INVENTÁRIO
===================================================== */

function updateInventory() {

    const list =
        document.getElementById(
            "inventory-list"
        );


    if (!list) {
        return;
    }


    list.innerHTML = "";


    if (
        inventory.length === 0
    ) {

        list.innerHTML =
            `<span class="empty">
                Nenhum item encontrado.
            </span>`;

        return;
    }


    inventory.forEach(item => {

        const element =
            document.createElement(
                "span"
            );


        element.className =
            "item";


        element.textContent =
            "🔹 " + item;


        list.appendChild(
            element
        );

    });
}


/* =====================================================
   MOSTRAR CENA
===================================================== */

function showScene(sceneId) {

    if (gameOver) {
        return;
    }


    currentScene =
        sceneId;


    /* TROCAR IMAGEM */

    changeBackground(
        sceneId
    );


    /* =================================================
       FINAIS
    ================================================= */

    if (
        sceneId === "vitoria"
    ) {

        endGame(

            "VOCÊ ESCAPOU!",

            "Você conseguiu sair do hospital. " +
            "Mesmo assim, muitas perguntas continuam sem resposta."

        );

        return;
    }


    if (
        sceneId === "vitoria_secreta"
    ) {

        endGame(

            "FINAL SECRETO",

            "Você encontrou uma passagem escondida " +
            "e descobriu uma parte da verdade sobre o hospital."

        );

        return;
    }


    if (
        sceneId === "final_verdade"
    ) {

        endGame(

            "A VERDADE FOI DESCOBERTA",

            "Os documentos revelaram o segredo do hospital. " +
            "Agora você precisa decidir o que fazer com essa descoberta."

        );

        return;
    }


    /* =================================================
       PEGAR CENA
    ================================================= */

    const scene =
        scenes[sceneId];


    if (!scene) {

        console.error(
            "Cena não encontrada:",
            sceneId
        );

        return;
    }


    /* =================================================
       ITEM
    ================================================= */

    if (scene.item) {

        addItem(
            scene.item
        );

    }


    /* =================================================
       PISTA
    ================================================= */

    if (scene.clue) {

        addClue(
            scene.clue
        );

    }


    /* =================================================
       MISSÕES
    ================================================= */

    if (
        sceneId === "recepcao"
    ) {

        setMission(
            "lanterna"
        );

    }


    else if (
        sceneId === "corredor"
    ) {

        if (
            inventory.includes(
                "Chave do Subsolo"
            )
        ) {

            setMission(
                "gerador"
            );

        } else {

            setMission(
                "chave"
            );

        }

    }


    else if (
        sceneId === "gerador" ||
        sceneId === "painel"
    ) {

        setMission(
            "gerador"
        );

    }


    else if (
        sceneId === "subsolo" ||
        sceneId === "subsolo_aberto"
    ) {

        setMission(
            "subsolo"
        );

    }


    else if (
        sceneId === "laboratorio" ||
        sceneId === "documentos"
    ) {

        setMission(
            "pistas"
        );

    }


    else if (
        sceneId === "passagem" ||
        sceneId === "final_secreto"
    ) {

        setMission(
            "segredo"
        );

    }


    else if (
        sceneId === "saida"
    ) {

        setMission(
            "fuga"
        );

    }


    /* =================================================
       BATERIA
    ================================================= */

    if (
        sceneId !== "start" &&
        inventory.includes(
            "Lanterna"
        )
    ) {

        useBattery(3);

    }


    /* =================================================
       TEXTO
    ================================================= */

    const story =
        document.getElementById(
            "story-text"
        );


    if (story) {

        story.innerHTML = "";


        const paragraph =
            document.createElement(
                "p"
            );


        paragraph.textContent =
            scene.text;


        story.appendChild(
            paragraph
        );


        /* Reiniciar animação */

        story.style.animation =
            "none";


        void story.offsetWidth;


        story.style.animation =
            "storyAppear 0.5s ease";

    }


    /* =================================================
       ESCOLHAS
    ================================================= */

    const choices =
        document.getElementById(
            "choices"
        );


    if (!choices) {
        return;
    }


    choices.innerHTML = "";


    scene.choices.forEach(
        choice => {

            const button =
                document.createElement(
                    "button"
                );


            button.textContent =
                choice.text;


            /* =========================================
               VERIFICAR ITEM
            ========================================= */

            if (
                choice.requires &&
                !inventory.includes(
                    choice.requires
                )
            ) {

                button.disabled =
                    true;


                button.textContent +=
                    " 🔒 Precisa de: " +
                    choice.requires;

            }


            /* =========================================
               CLIQUE
            ========================================= */

            button.onclick = () => {

                if (
                    choice.requires &&
                    !inventory.includes(
                        choice.requires
                    )
                ) {

                    return;

                }


                /* SANIDADE */

                if (
                    typeof choice.sanity ===
                    "number"
                ) {

                    updateSanity(
                        choice.sanity
                    );

                }


                if (
                    sanity <= 0
                ) {

                    return;

                }


                /* PRÓXIMA CENA */

                showScene(
                    choice.next
                );

            };


            choices.appendChild(
                button
            );

        }
    );
}


/* =====================================================
   FINAL
===================================================== */

function endGame(
    title,
    text
) {

    const endingTitle =
        document.getElementById(
            "ending-title"
        );


    const endingText =
        document.getElementById(
            "ending-text"
        );


    if (endingTitle) {

        endingTitle.textContent =
            title;

    }


    if (endingText) {

        endingText.textContent =

            text +

            "\n\n🔎 Pistas encontradas: " +
            clues.length +

            "\n🎒 Itens encontrados: " +
            inventory.length +

            "\n🧠 Sanidade final: " +
            sanity + "%";

    }


    showScreen(
        "victory-screen"
    );
}


/* =====================================================
   EVENTOS ALEATÓRIOS
===================================================== */

setInterval(() => {

    const game =
        document.getElementById(
            "game-screen"
        );


    if (!game) {
        return;
    }


    if (
        game.classList.contains(
            "hidden"
        )
    ) {

        return;

    }


    if (gameOver) {
        return;
    }


    const chance =
        Math.random();


    if (
        chance < 0.25
    ) {

        const events = [

            "💡 As luzes piscaram.",

            "🚪 Você ouviu uma porta bater.",

            "🔊 Um barulho veio do corredor.",

            "👀 Você teve a sensação de estar sendo observado."

        ];


        const random =
            Math.floor(
                Math.random() *
                events.length
            );


        showNotification(
            events[random]
        );


        updateSanity(
            -2
        );

    }

}, 12000);


/* =====================================================
   INICIAR COM O FUNDO INICIAL
===================================================== */

changeBackground(
    "start"
);