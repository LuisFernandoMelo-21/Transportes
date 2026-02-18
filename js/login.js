// =============================
// USUÁRIOS PADRÃO (primeiro acesso)
// =============================

if (!localStorage.getItem("usuarios")) {
    const usuariosPadrao = [
        {
            nome: "Luis",
            email: "luis@admin.com",
            senha: "2503",
            tipo: "admin"
        }
    ];

    localStorage.setItem("usuarios", JSON.stringify(usuariosPadrao));
}

// =============================
// LOGIN
// =============================

const form = document.getElementById("formLogin");

form.addEventListener("submit", function (e) {
    e.preventDefault();

    const emailDigitado = document.getElementById("email").value.trim();
    const senhaDigitada = document.getElementById("senha").value.trim();

    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const usuarioEncontrado = usuarios.find(user =>
        user.email === emailDigitado &&
        user.senha === senhaDigitada
    );

    if (usuarioEncontrado) {
        localStorage.setItem("usuarioLogado", JSON.stringify(usuarioEncontrado));
        window.location.href = "dashboard.html";
    } else {
        alert("Email ou senha incorretos!");
    }
});
