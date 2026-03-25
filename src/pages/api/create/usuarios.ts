import type { NextApiRequest, NextApiResponse } from "next";

import { createId, readDatabase, type Usuario, writeDatabase } from "@/lib/library-db";

export default function handler(req: NextApiRequest, res: NextApiResponse<Usuario | { message: string }>) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Método não permitido" });
  }

  const { nome, email, telefone } = req.body;

  if (!nome || !email || !telefone) {
    return res.status(400).json({ message: "Campos obrigatórios" });
  }

  const data = readDatabase();

  const emailExiste = data.usuarios.find((usuario) => usuario.email === email);

  if (emailExiste) {
    return res.status(400).json({ message: "Email já cadastrado" });
  }

  const novoUsuario: Usuario = {
    id: createId(),
    nome,
    email,
    telefone
  };

  data.usuarios.push(novoUsuario);

  writeDatabase(data);

  return res.status(201).json(novoUsuario);
}