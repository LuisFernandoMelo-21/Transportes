const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

if (!usuarioLogado) {
    window.location.href = "login.html";
}

if (usuarioLogado.tipo !== "admin") {
    alert("Apenas administrador pode acessar!");
    window.location.href = "dashboard.html";
}

const tabela = document.querySelector("#tabelaUsuarios tbody");
const inputBusca = document.getElementById("busca");

function carregarUsuarios(filtro = "") {
    tabela.innerHTML = "";

    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const usuariosFiltrados = usuarios.filter(user =>
        user.nome.toLowerCase().includes(filtro.toLowerCase())
    );

    usuariosFiltrados.forEach((user, index) => {
        const linha = `
            <tr>
                <td>${user.nome}</td>
                <td>${user.email}</td>
                <td>${user.senha}</td>
                <td>
                    ${user.tipo !== "admin" ? 
                        `<button onclick="excluirUsuario('${user.email}')">Excluir</button>` 
                        : "Admin"}
                </td>
            </tr>
        `;

        tabela.innerHTML += linha;
    });
}

function excluirUsuario(email) {
    if (!confirm("Tem certeza que deseja excluir?")) return;

    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    usuarios = usuarios.filter(user => user.email !== email);

    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    carregarUsuarios(inputBusca.value);
}

inputBusca.addEventListener("input", function() {
    carregarUsuarios(this.value);
});

carregarUsuarios();
