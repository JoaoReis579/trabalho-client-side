import type { NextApiRequest, NextApiResponse } from "next";

import { readDatabase, type Livro } from "@/lib/library-db";

export default function handler(req: NextApiRequest, res: NextApiResponse<Livro[] | { message: string }>) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Método não permitido" });
  }

  const data = readDatabase();

  return res.status(200).json(data.livros);
}