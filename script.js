document.addEventListener("DOMContentLoaded", () => {
  const inputNome = document.getElementById("nomeRegistro");
  const formRegistro = document.getElementById("formRegistro");
  const tabelaBody = document.querySelector("#tabelaRegistros tbody");
  const campoFiltro = document.getElementById("filtro");
  const btnLimpar = document.getElementById("limparTabela");
  const btnExportar = document.getElementById("exportarExcel");

  if (!tabelaBody) {
    console.error(
      "Elemento #tabelaRegistros tbody não encontrado. Verifique o ID da tabela no HTML.",
    );
    return;
  }

  let registros = JSON.parse(localStorage.getItem("registros")) || [];

  function salvarRegistros() {
    localStorage.setItem("registros", JSON.stringify(registros));
  }

  function atualizarTabela() {
    tabelaBody.innerHTML = "";
    const termo =
      campoFiltro && campoFiltro.value ? campoFiltro.value.toLowerCase() : "";

    registros.forEach((r) => {
      const matches =
        termo === "" || (r.nome && r.nome.toLowerCase().includes(termo));
      if (!matches) return;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.nome}</td>
        <td>${r.data}</td>
        <td>${r.entrada}</td>
        <td>${r.saida || "—"}</td>
      `;
      tabelaBody.appendChild(tr);
    });
  }
  formRegistro.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = inputNome.value.trim();
    if (!nome) return alert("Digite um nome.");

    const agora = new Date();
    const data = agora.toLocaleDateString("pt-BR");
    const hora = agora.toLocaleTimeString("pt-BR");

    const aberto = registros.find((r) => r.nome === nome && !r.saida);
    if (aberto) {
      aberto.saida = hora;
    } else {
      registros.push({ nome, data, entrada: hora, saida: "" });
    }

    salvarRegistros();
    atualizarTabela();
    formRegistro.reset();
  });

  if (btnLimpar) {
    btnLimpar.addEventListener("click", () => {
      if (confirm("Tem certeza que deseja limpar todos os registros?")) {
        registros = [];
        salvarRegistros();
        atualizarTabela();
      }
    });
  }

  if (btnExportar) {
    btnExportar.addEventListener("click", () => {
      if (!window.XLSX) return alert("Biblioteca XLSX não carregada!");
      const dados = registros.map((r) => ({
        Nome: r.nome,
        Data: r.data,
        Entrada: r.entrada,
        Saída: r.saida || "",
      }));
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(dados);
      XLSX.utils.book_append_sheet(wb, ws, "Registros");
      XLSX.writeFile(wb, "registros.xlsx");
    });
  }
  if (campoFiltro) campoFiltro.addEventListener("input", atualizarTabela);

  atualizarTabela();
});
