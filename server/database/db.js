import sqlite3 from "sqlite3";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..", "..");

const dbPath = path.join(projectRoot, "excell_sistem001.db");

export const DB = new sqlite3.Database(dbPath);

const COLUNAS_ENTIDADES = [
  { nome: "id", tipo: "INTEGER PRIMARY KEY AUTOINCREMENT" },
  { nome: "codigo_entidade", tipo: "TEXT NULL" },
  { nome: "nome", tipo: "TEXT NULL" },
  { nome: "nome_comercial", tipo: "TEXT NULL" },
  { nome: "tipo", tipo: "TEXT NULL" },
  { nome: "morada", tipo: "TEXT NULL" },
  { nome: "codigo_postal", tipo: "TEXT NULL" },
  { nome: "cidade", tipo: "TEXT NULL" },
  { nome: "distrito", tipo: "TEXT NULL" },
  { nome: "pais", tipo: "TEXT NULL" },
  { nome: "contribuinte", tipo: "TEXT NULL" },
  { nome: "limite_credito", tipo: "REAL NULL" },
  { nome: "valor", tipo: "REAL NULL" },
  { nome: "limite_dias_credito", tipo: "INTEGER NULL" },
  { nome: "ultima_compra", tipo: "TEXT NULL" },
  { nome: "saldo", tipo: "REAL NULL" },
  { nome: "desconto", tipo: "REAL NULL" },
  { nome: "comissao", tipo: "REAL NULL" },
  { nome: "aniversario", tipo: "TEXT NULL" },
  { nome: "alerta_credito", tipo: "REAL NULL" },
  { nome: "taxa_servico", tipo: "REAL NULL" },
  { nome: "retencao_fonte", tipo: "TEXT NULL" },
  { nome: "taxa_retencao", tipo: "REAL NULL" },
  { nome: "tipo_sujeito", tipo: "TEXT NULL" },
  { nome: "mensagem_alerta", tipo: "TEXT NULL" },
  { nome: "vendas_canceladas", tipo: "TEXT NULL" },
  { nome: "modo_pagamento", tipo: "TEXT NULL" },
  { nome: "sexo", tipo: "TEXT NULL" },
  { nome: "cartao_cliente", tipo: "TEXT NULL" },
  { nome: "data_expiracao_cartao", tipo: "TEXT NULL" },
  { nome: "dias_cartao", tipo: "INTEGER NULL" },
  { nome: "regime_caixa", tipo: "TEXT NULL" },
  { nome: "regiao", tipo: "TEXT NULL" },
  { nome: "pais_emissor", tipo: "TEXT NULL" },
  { nome: "inativo", tipo: "TEXT NULL" },
  { nome: "grupo_entidade", tipo: "TEXT NULL" },
  { nome: "excluir_extracto", tipo: "TEXT NULL" },
];

function tableExists(nome) {
  return new Promise((resolve, reject) => {
    DB.get(
      "SELECT name FROM sqlite_master WHERE type='table' AND name = ?",
      [nome],
      (err, row) => {
        if (err) reject(err);
        else resolve(!!row);
      },
    );
  });
}

function getColumns(nome) {
  return new Promise((resolve, reject) => {
    DB.all(`PRAGMA table_info(${nome})`, (err, rows) => {
      if (err) reject(err);
      else resolve(rows.map((r) => r.name));
    });
  });
}

export const CreateTable = async () => {
  const existe = await tableExists("entidades");
  if (!existe) {
    const colunasSQL = COLUNAS_ENTIDADES.map((c) => `${c.nome} ${c.tipo}`).join(",\n      ");
    await new Promise((resolve, reject) => {
      DB.run(`CREATE TABLE entidades (${colunasSQL})`, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  } else {
    const existentes = new Set(await getColumns("entidades"));
    for (const col of COLUNAS_ENTIDADES) {
      if (col.nome === "id") continue;
      if (!existentes.has(col.nome)) {
        try {
          await new Promise((resolve, reject) => {
            DB.run(
              `ALTER TABLE entidades ADD COLUMN ${col.nome} ${col.tipo}`,
              function (err) {
                if (err) reject(err);
                else resolve();
              },
            );
          });
          console.log(`[DB] Coluna adicionada: entidades.${col.nome}`);
        } catch (e) {
          console.warn(`[DB] Não foi possível adicionar ${col.nome}:`, e.message);
        }
      }
    }
  }

  DB.run(
    `CREATE INDEX IF NOT EXISTS idx_entidades_contribuinte ON entidades(contribuinte)`,
  );
  DB.run(`CREATE INDEX IF NOT EXISTS idx_entidades_nome ON entidades(nome)`);
};

await CreateTable();
