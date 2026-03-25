import type { NextApiRequest, NextApiResponse } from "next";

import { createId, readDatabase, type Emprestimo, writeDatabase } from "@/lib/library-db";

export default function handler(req: NextApiRequest, res: NextApiResponse<Emprestimo | { message: string }>) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Método não permitido" });
  }

  const { usuarioId, livrosIds } = req.body;

  if (!usuarioId || !livrosIds || !Array.isArray(livrosIds) || livrosIds.length === 0) {
    return res.status(400).json({ message: "Dados inválidos" });
  }

  const data = readDatabase();

  const usuario = data.usuarios.find((item) => item.id === usuarioId);
  if (!usuario) {
    return res.status(404).json({ message: "Usuário não encontrado" });
  }

  const livros = (livrosIds as string[]).map((id) => data.livros.find((livro) => livro.id === id));

  if (livros.includes(undefined)) {
    return res.status(404).json({ message: "Livro não encontrado" });
  }

  for (const livro of livros) {
    if (!livro) {
      return res.status(404).json({ message: "Livro não encontrado" });
    }

    if (livro.quantidade <= livro.qtdEmprestados) {
      return res.status(400).json({ message: `Livro ${livro.titulo} sem estoque disponível` });
    }
  }

  livros.forEach((livro) => {
    if (livro) {
      livro.qtdEmprestados += 1;
    }
  });

  const emprestimo: Emprestimo = {
    id: createId(),
    usuarioId,
    livrosIds,
    status: "ativo",
    dataEmprestimo: new Date().toISOString()
  };

  data.emprestimos.push(emprestimo);

  writeDatabase(data);

  return res.status(201).json(emprestimo);
}