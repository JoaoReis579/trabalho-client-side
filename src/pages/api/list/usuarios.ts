import type { NextApiRequest, NextApiResponse } from "next";

import { readDatabase, type Usuario } from "@/lib/library-db";

export default function handler(req: NextApiRequest, res: NextApiResponse<Usuario[] | { message: string }>) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Método não permitido" });
  }

  const data = readDatabase();

  return res.status(200).json(data.usuarios);
}