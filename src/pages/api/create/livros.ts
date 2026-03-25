import type { NextApiRequest, NextApiResponse } from "next";

import { createId, readDatabase, type Livro, writeDatabase } from "@/lib/library-db";

export default function handler(req: NextApiRequest, res: NextApiResponse<Livro | { message: string }>) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Método não permitido" });
  }

  const { titulo, genero, autor, quantidade } = req.body;

  if (!titulo || !genero || !autor || quantidade == null) {
    return res.status(400).json({ message: "Campos obrigatórios" });
  }

  const data = readDatabase();

  const duplicado = data.livros.find(
    (livro) => livro.titulo === titulo && livro.autor === autor
  );

  if (duplicado) {
    return res.status(400).json({ message: "Livro já cadastrado" });
  }

  const novoLivro: Livro = {
    id: createId(),
    titulo,
    genero,
    autor,
    quantidade: Number(quantidade),
    qtdEmprestados: 0
  };

  data.livros.push(novoLivro);

  writeDatabase(data);

  return res.status(201).json(novoLivro);
}