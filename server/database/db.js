import sqlite3 from "sqlite3";

export const DB = new sqlite3.Database("excell_sistem.db");

export const CreateTable = () => {
  DB.run(`
    CREATE TABLE IF NOT EXISTS entidades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      codigo_entidade TEXT NULL,
      nome TEXT NULL,
      nome_comercial TEXT NULL,
      tipo TEXT NULL,
      morada TEXT NULL,
      codigo_postal TEXT NULL,
      cidade TEXT NULL,
      distrito TEXT NULL,
      pais TEXT NULL,

      contribuinte TEXT UNIQUE NULL,

      limite_credito REAL NULL,
      valor REAL NULL,
      limite_dias_credito INTEGER NULL,
      ultima_compra TEXT NULL,

      saldo REAL NULL,
      desconto REAL NULL,
      comissao REAL NULL,
      aniversario TEXT NULL,

      alerta_credito REAL NULL,
      taxa_servico REAL NULL,

      retencao_fonte TEXT NULL,
      taxa_retencao REAL NULL,
      tipo_sujeito TEXT NULL,
      mensagem_alerta TEXT NULL,
      vendas_canceladas TEXT NULL,

      modo_pagamento TEXT NULL,
      sexo TEXT NULL,

      cartao_cliente TEXT NULL,
      data_expiracao_cartao TEXT NULL,
      dias_cartao INTEGER NULL,

      regime_caixa TEXT NULL,
      regiao TEXT NULL,
      pais_emissor TEXT NULL,

      inativo TEXT NULL,
      grupo_entidade TEXT NULL,
      excluir_extracto TEXT NULL
    )
  `);
};

CreateTable();