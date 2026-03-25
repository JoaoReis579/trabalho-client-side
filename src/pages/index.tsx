import { useEffect, useMemo, useState } from "react";

import type { Emprestimo, Livro, Usuario } from "@/lib/library-db";

type UsuarioForm = {
  nome: string;
  email: string;
  telefone: string;
};

type LivroForm = {
  titulo: string;
  autor: string;
  genero: string;
  quantidade: number;
};

type EmprestimoForm = {
  usuarioId: string;
  livroId: string;
};

type ErrorResponse = {
  message: string;
};

type Feedback = {
  type: "success" | "error";
  text: string;
};

const initialUsuarioForm: UsuarioForm = {
  nome: "",
  email: "",
  telefone: ""
};

const initialLivroForm: LivroForm = {
  titulo: "",
  autor: "",
  genero: "",
  quantidade: 0
};

const initialEmprestimoForm: EmprestimoForm = {
  usuarioId: "",
  livroId: ""
};

export default function Home() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [livros, setLivros] = useState<Livro[]>([]);
  const [emprestimos, setEmprestimos] = useState<Emprestimo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const [usuarioForm, setUsuarioForm] = useState<UsuarioForm>(initialUsuarioForm);

  const [livroForm, setLivroForm] = useState<LivroForm>(initialLivroForm);

  const [emprestimoForm, setEmprestimoForm] = useState<EmprestimoForm>(initialEmprestimoForm);

  const [devolucaoId, setDevolucaoId] = useState("");

  useEffect(() => {
    void carregarDados();
  }, []);

  async function carregarDados() {
    setIsLoading(true);

    try {
      const [usuariosRes, livrosRes, emprestimosRes] = await Promise.all([
        fetch("/api/list/usuarios"),
        fetch("/api/list/livros"),
        fetch("/api/list/emprestimos")
      ]);

      if (!usuariosRes.ok || !livrosRes.ok || !emprestimosRes.ok) {
        throw new Error("Não foi possível carregar os dados.");
      }

      const [usuariosData, livrosData, emprestimosData] = await Promise.all([
        usuariosRes.json() as Promise<Usuario[]>,
        livrosRes.json() as Promise<Livro[]>,
        emprestimosRes.json() as Promise<Emprestimo[]>
      ]);

      setUsuarios(usuariosData);
      setLivros(livrosData);
      setEmprestimos(emprestimosData);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erro ao carregar dados.";
      setFeedback({ type: "error", text: message });
    } finally {
      setIsLoading(false);
    }
  }

  async function getErrorMessage(res: Response) {
    const error = (await res.json()) as ErrorResponse;
    return error.message;
  }

  async function cadastrarUsuario() {
    if (!usuarioForm.nome || !usuarioForm.email || !usuarioForm.telefone) {
      setFeedback({ type: "error", text: "Preencha todos os campos do usuário." });
      return;
    }
    const res = await fetch("/api/create/usuarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(usuarioForm)
    });
    if (!res.ok) {
      setFeedback({ type: "error", text: await getErrorMessage(res) });
      return;
    }
    setUsuarioForm(initialUsuarioForm);
    setFeedback({ type: "success", text: "Usuário cadastrado com sucesso." });
    await carregarDados();
  }

  async function cadastrarLivro() {
    if (!livroForm.titulo || !livroForm.autor || !livroForm.genero || livroForm.quantidade <= 0) {
      setFeedback({ type: "error", text: "Preencha todos os campos do livro corretamente." });
      return;
    }
    const res = await fetch("/api/create/livros", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(livroForm)
    });
    if (!res.ok) {
      setFeedback({ type: "error", text: await getErrorMessage(res) });
      return;
    }
    setLivroForm(initialLivroForm);
    setFeedback({ type: "success", text: "Livro cadastrado com sucesso." });
    await carregarDados();
  }

  async function emprestar() {
    if (!emprestimoForm.usuarioId || !emprestimoForm.livroId) {
      setFeedback({ type: "error", text: "Selecione usuário e livro para emprestar." });
      return;
    }
    const res = await fetch("/api/emprestar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuarioId: emprestimoForm.usuarioId,
        livrosIds: [emprestimoForm.livroId]
      })
    });
    if (!res.ok) {
      setFeedback({ type: "error", text: await getErrorMessage(res) });
      return;
    }
    setEmprestimoForm(initialEmprestimoForm);
    setFeedback({ type: "success", text: "Empréstimo registrado com sucesso." });
    await carregarDados();
  }

  async function devolver() {
    if (!devolucaoId) {
      setFeedback({ type: "error", text: "Selecione um empréstimo para devolver." });
      return;
    }
    const res = await fetch("/api/devolver", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emprestimoId: devolucaoId })
    });
    if (!res.ok) {
      setFeedback({ type: "error", text: await getErrorMessage(res) });
      return;
    }
    setDevolucaoId("");
    setFeedback({ type: "success", text: "Devolução registrada com sucesso." });
    await carregarDados();
  }

  const usuariosPorId = useMemo(() => new Map(usuarios.map((usuario) => [usuario.id, usuario])), [usuarios]);
  const livrosPorId = useMemo(() => new Map(livros.map((livro) => [livro.id, livro])), [livros]);
  const emprestimosAtivos = useMemo(
    () => emprestimos.filter((emprestimo) => emprestimo.status === "ativo"),
    [emprestimos]
  );
  const livrosDisponiveis = useMemo(
    () => livros.filter((livro) => livro.quantidade > livro.qtdEmprestados),
    [livros]
  );

  return (
    <main className="page-shell">
      <header className="page-header">
        <h1 className="page-header__title">Sistema de Biblioteca</h1>
        <p className="page-header__description">
          Página simples com 3 seções: cadastro de usuário, cadastro de livro e cadastro de empréstimo.
        </p>
        <p className="page-header__status">
          {isLoading
            ? "Carregando dados..."
            : `${usuarios.length} usuários, ${livros.length} livros e ${emprestimosAtivos.length} empréstimos ativos.`}
        </p>
      </header>

      {feedback ? (
        <section className={`feedback-banner feedback-banner--${feedback.type}`}>
          <strong>{feedback.type === "success" ? "Sucesso" : "Atenção"}</strong>
          <span>{feedback.text}</span>
        </section>
      ) : null}

      <section className="section-grid">
        <article className="section-panel">
          <div className="section-panel__header">
            <h2>Cadastro de usuário</h2>
            <p>Crie o registro do leitor com nome, email e telefone.</p>
          </div>

          <div className="form-stack">
            <input
              placeholder="Nome completo"
              value={usuarioForm.nome}
              onChange={(event) => setUsuarioForm({ ...usuarioForm, nome: event.target.value })}
            />
            <input
              placeholder="Email"
              value={usuarioForm.email}
              onChange={(event) => setUsuarioForm({ ...usuarioForm, email: event.target.value })}
            />
            <input
              placeholder="Telefone"
              value={usuarioForm.telefone}
              onChange={(event) => setUsuarioForm({ ...usuarioForm, telefone: event.target.value })}
            />
            <button className="primary-button" onClick={cadastrarUsuario}>Cadastrar usuário</button>
          </div>

          <div className="section-panel__footer">
            <h3>Usuários cadastrados</h3>
            <div className="mini-list">
              {usuarios.slice(0, 5).map((usuario) => (
                <article className="mini-list__item" key={usuario.id}>
                  <strong>{usuario.nome}</strong>
                  <span>{usuario.email}</span>
                </article>
              ))}
            </div>
          </div>
        </article>

        <article className="section-panel">
          <div className="section-panel__header">
            <h2>Cadastro de livro</h2>
            <p>Adicione títulos ao acervo e defina a quantidade disponível.</p>
          </div>

          <div className="form-stack">
            <input
              placeholder="Título do livro"
              value={livroForm.titulo}
              onChange={(event) => setLivroForm({ ...livroForm, titulo: event.target.value })}
            />
            <input
              placeholder="Autor"
              value={livroForm.autor}
              onChange={(event) => setLivroForm({ ...livroForm, autor: event.target.value })}
            />
            <input
              placeholder="Gênero"
              value={livroForm.genero}
              onChange={(event) => setLivroForm({ ...livroForm, genero: event.target.value })}
            />
            <input
              type="number"
              min="1"
              placeholder="Quantidade"
              value={livroForm.quantidade || ""}
              onChange={(event) => setLivroForm({ ...livroForm, quantidade: Number(event.target.value) })}
            />
            <button className="primary-button" onClick={cadastrarLivro}>Cadastrar livro</button>
          </div>

          <div className="section-panel__footer">
            <h3>Acervo recente</h3>
            <div className="mini-list">
              {livros.slice(0, 5).map((livro) => (
                <article className="mini-list__item" key={livro.id}>
                  <strong>{livro.titulo}</strong>
                  <span>{livro.quantidade - livro.qtdEmprestados} disponíveis</span>
                </article>
              ))}
            </div>
          </div>
        </article>

        <article className="section-panel section-panel--loan">
          <div className="section-panel__header">
            <h2>Cadastro de empréstimo</h2>
            <p>Registre empréstimos e devoluções no mesmo painel.</p>
          </div>

          <div className="form-stack">
            <select
              value={emprestimoForm.usuarioId}
              onChange={(event) => setEmprestimoForm({ ...emprestimoForm, usuarioId: event.target.value })}
            >
              <option value="">Selecione o usuário</option>
              {usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nome}
                </option>
              ))}
            </select>

            <select
              value={emprestimoForm.livroId}
              onChange={(event) => setEmprestimoForm({ ...emprestimoForm, livroId: event.target.value })}
            >
              <option value="">Selecione o livro</option>
              {livrosDisponiveis.map((livro) => (
                <option key={livro.id} value={livro.id}>
                  {livro.titulo} ({livro.quantidade - livro.qtdEmprestados} disponíveis)
                </option>
              ))}
            </select>

            <button className="primary-button" onClick={emprestar}>Cadastrar empréstimo</button>
          </div>

          <div className="loan-tools">
            <div>
              <h3>Devolução</h3>
              <p>Escolha um empréstimo ativo para finalizar.</p>
            </div>

            <div className="inline-controls">
              <select
                value={devolucaoId}
                onChange={(event) => setDevolucaoId(event.target.value)}
              >
                <option value="">Selecione o empréstimo</option>
                {emprestimosAtivos.map((emprestimo) => (
                  <option key={emprestimo.id} value={emprestimo.id}>
                    {`${usuariosPorId.get(emprestimo.usuarioId)?.nome || "Desconhecido"} • ${new Date(emprestimo.dataEmprestimo).toLocaleDateString()}`}
                  </option>
                ))}
              </select>
              <button className="secondary-button" onClick={devolver}>Registrar devolução</button>
            </div>
          </div>

          <div className="section-panel__footer">
            <h3>Empréstimos ativos</h3>
            <div className="mini-list">
              {emprestimosAtivos.length === 0 ? (
                <article className="mini-list__item mini-list__item--empty">
                  <strong>Nenhum empréstimo ativo</strong>
                  <span>Os novos registros vão aparecer aqui.</span>
                </article>
              ) : (
                emprestimosAtivos.map((emprestimo) => {
                  const usuario = usuariosPorId.get(emprestimo.usuarioId);
                  const livrosEmprestados = emprestimo.livrosIds
                    .map((id) => livrosPorId.get(id)?.titulo)
                    .filter(Boolean)
                    .join(", ");

                  return (
                    <article className="mini-list__item" key={emprestimo.id}>
                      <strong>{usuario?.nome || "Usuário desconhecido"}</strong>
                      <span>{livrosEmprestados || "Livro não encontrado"}</span>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}