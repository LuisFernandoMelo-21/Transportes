const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

if (!usuarioLogado) {
    window.location.href = "login.html";
}

// 🔒 Só admin pode acessar
if (usuarioLogado.tipo !== "admin") {
    alert("Acesso permitido apenas para administrador!");
    window.location.href = "dashboard.html";
}



const formCadastro = document.getElementById("formCadastro");

formCadastro.addEventListener("submit", function(e) {
    e.preventDefault();

    const nome = document.getElementById("nome").value;
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const emailExiste = usuarios.find(user => user.email === email);

    if (emailExiste) {
        alert("Esse email já está cadastrado!");
        return;
    }

    const novoUsuario = {
        nome: nome,
        email: email,
        senha: senha,
        tipo: "funcionario"
    };

    usuarios.push(novoUsuario);

    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    alert("Usuário cadastrado com sucesso!");
    window.location.href = "login.html";
});
