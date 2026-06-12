import { DB } from "../db.js";

export class DbModule {
  static GetAllClientes() {
    return new Promise((resolve, reject) => {
      DB.all("SELECT * FROM entidades", (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static InsertCliente(cliente) {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO entidades (
          codigo_entidade,
          nome,
          nome_comercial,
          tipo,
          morada,
          codigo_postal,
          cidade,
          distrito,
          pais,
          contribuinte,
          limite_credito,
          valor,
          limite_dias_credito,
          ultima_compra,
          saldo,
          desconto,
          comissao,
          aniversario,
          alerta_credito,
          taxa_servico,
          retencao_fonte,
          taxa_retencao,
          tipo_sujeito,
          mensagem_alerta,
          vendas_canceladas,
          modo_pagamento,
          sexo,
          cartao_cliente,
          data_expiracao_cartao,
          dias_cartao,
          regime_caixa,
          regiao,
          pais_emissor,
          inativo,
          grupo_entidade,
          excluir_extracto
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        )
      `;

      const values = [
        cliente["Cód. Entidade"],
        cliente["Nome"],
        cliente["Nome Comercial"],
        cliente["Tipo"],
        cliente["Morada"],
        cliente["Código Postal"],
        cliente["Cidade"],
        cliente["Distrito"],
        cliente["País"],

        cliente["Contribuinte"],

        Number(cliente["Limite de crédito"]) || 0,
        Number(cliente["Valor:"]) || 0,
        Number(cliente["Limite de dias de crédito"]) || 0,

        cliente["Última compra"] || null,

        Number(cliente["Saldo"]) || 0,
        Number(cliente["Desconto"]) || 0,
        Number(cliente["Comissão"]) || 0,
        cliente["Aniversário"] || null,

        Number(cliente["Alerta de crédito"]) || 0,
        Number(cliente["Taxa de serviço"]) || 0,

        cliente["Retenção na fonte"],
        Number(cliente["Taxa de retenção"]) || 0,
        cliente["Tipo de sujeito"],
        cliente["Mensagem de alerta"],
        cliente["Vendas Canceladas"],

        cliente["Modo de pagamento padrão"],
        cliente["Sexo"],

        cliente["Nº de cartão de cliente"],
        cliente["Data de expiração do cartão de cliente"],
        Number(cliente["Dias do cartão do cliente"]) || 0,

        cliente["Regime de caixa"],
        cliente["Região"],
        cliente["País Emissor"],

        cliente["Inativo"],
        cliente["Grupo de Entidade"],
        cliente["Excluir de envio de extracto"]
      ];

      DB.run(query, values, function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
  }
}