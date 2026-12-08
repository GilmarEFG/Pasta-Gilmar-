const URL_PLANILHA = "https://script.google.com/macros/s/AKfycbwdOI4p1_hN-Yo52odptRS_-s3aFzwwPconeX-yUu_0AmYkwPwMji5yEUiDD_uFKyI_/exec";
const form = document.getElementById("formulario")
const aviso = document.getElementById("aviso")
form.addEventListener("submit", function(evento){
  evento.preventDefault();
  aviso.textContent = "Enviando..."
  fetch(URL_PLANILHA,{
    method: "POST",
    mode: "no-cors",
    body: new FormData(form)
  })
    .then(function () {
      aviso.textContent = "Enviado com sucesso!";
      form.reset(); // limpa os campos
    })
    .catch(function () {
      aviso.textContent = "Erro ao enviar. Tente de novo.";
    });
})



  .then(function () {
      aviso.textContent = "Enviado com sucesso!";
      form.reset(); // limpa os campos
    })
    .catch(function () {
      aviso.textContent = "Erro ao enviar. Tente de novo.";
    });
