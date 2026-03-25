import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

export type Usuario = {
  id: string;
  nome: string;
  email: string;
  telefone: string;
};

export type Livro = {
  id: string;
  titulo: string;
  autor: string;
  genero: string;
  quantidade: number;
  qtdEmprestados: number;
};

export type EmprestimoStatus = "ativo" | "concluido";

export type Emprestimo = {
  id: string;
  usuarioId: string;
  livrosIds: string[];
  status: EmprestimoStatus;
  dataEmprestimo: string;
  dataDevolucao?: string;
};

export type BibliotecaData = {
  usuarios: Usuario[];
  livros: Livro[];
  emprestimos: Emprestimo[];
};

const databasePath = path.join(process.cwd(), "src/pages/api/bd.json");

const emptyDatabase: BibliotecaData = {
  usuarios: [],
  livros: [],
  emprestimos: []
};

let databaseCache: BibliotecaData | null = null;
let databaseCacheMtimeMs = -1;

export function readDatabase(): BibliotecaData {
  if (!existsSync(databasePath)) {
    writeDatabase(emptyDatabase);
    return databaseCache as BibliotecaData;
  }

  const stats = statSync(databasePath);
  if (databaseCache && stats.mtimeMs === databaseCacheMtimeMs) {
    return databaseCache;
  }

  const fileContent = readFileSync(databasePath, "utf-8");
  databaseCache = JSON.parse(fileContent) as BibliotecaData;
  databaseCacheMtimeMs = stats.mtimeMs;
  return databaseCache;
}

export function writeDatabase(data: BibliotecaData) {
  writeFileSync(databasePath, JSON.stringify(data));
  databaseCache = data;
  databaseCacheMtimeMs = statSync(databasePath).mtimeMs;
}

export function createId() {
  return crypto.randomUUID();
}