import type { NextApiRequest, NextApiResponse } from "next";

import { readDatabase, writeDatabase } from "@/lib/library-db";

export default function handler(req: NextApiRequest, res: NextApiResponse<{ message: string }>) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Método não permitido" });
  }

  const { emprestimoId } = req.body;

  if (!emprestimoId) {
    return res.status(400).json({ message: "ID do empréstimo é obrigatório" });
  }

  const data = readDatabase();

  const emprestimo = data.emprestimos.find((item) => item.id === emprestimoId && item.status === "ativo");

  if (!emprestimo) {
    return res.status(404).json({ message: "Empréstimo não encontrado ou já devolvido" });
  }

  emprestimo.livrosIds.forEach((id) => {
    const livro = data.livros.find((item) => item.id === id);
    if (livro) {
      livro.qtdEmprestados = Math.max(0, livro.qtdEmprestados - 1);
    }
  });

  emprestimo.status = "concluido";
  emprestimo.dataDevolucao = new Date().toISOString();

  writeDatabase(data);

  return res.status(200).json({ message: "Devolução realizada com sucesso" });
}