import { DB } from "../db.js";

export class DbModule {
  static GetAllClientes() {
    return new Promise((resolve, reject) => {
      DB.all("SELECT * FROM entidades ORDER BY nome ASC", (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static GetClienteById(id) {
    return new Promise((resolve, reject) => {
      DB.get("SELECT * FROM entidades WHERE id = ?", [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static GetClienteByContribuinte(contribuinte) {
    return new Promise((resolve, reject) => {
      DB.get(
        "SELECT * FROM entidades WHERE contribuinte = ?",
        [contribuinte],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        },
      );
    });
  }

  static GetStats() {
    return new Promise((resolve, reject) => {
      DB.get(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN contribuinte IS NOT NULL AND contribuinte != '' THEN 1 ELSE 0 END) as com_contribuinte,
          SUM(CASE WHEN inativo = 'Sim' OR inativo = 'true' OR inativo = 1 THEN 1 ELSE 0 END) as inativos
        FROM entidades`,
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        },
      );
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
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        )
      `;

      const values = [
        cliente["Cód. Entidade"] ?? cliente.codigo_entidade ?? null,
        cliente["Nome"] ?? cliente.nome ?? null,
        cliente["Nome Comercial"] ?? cliente.nome_comercial ?? null,
        cliente["Tipo"] ?? cliente.tipo ?? null,
        cliente["Morada"] ?? cliente.morada ?? null,
        cliente["Código Postal"] ?? cliente.codigo_postal ?? null,
        cliente["Cidade"] ?? cliente.cidade ?? null,
        cliente["Distrito"] ?? cliente.distrito ?? null,
        cliente["País"] ?? cliente.pais ?? null,
        cliente["Contribuinte"] ?? cliente.contribuinte ?? null,
        Number(cliente["Limite de crédito"] ?? cliente.limite_credito) || 0,
        Number(cliente["Valor:"] ?? cliente.valor) || 0,
        Number(cliente["Limite de dias de crédito"] ?? cliente.limite_dias_credito) || 0,
        cliente["Última compra"] ?? cliente.ultima_compra ?? null,
        Number(cliente["Saldo"] ?? cliente.saldo) || 0,
        Number(cliente["Desconto"] ?? cliente.desconto) || 0,
        Number(cliente["Comissão"] ?? cliente.comissao) || 0,
        cliente["Aniversário"] ?? cliente.aniversario ?? null,
        Number(cliente["Alerta de crédito"] ?? cliente.alerta_credito) || 0,
        Number(cliente["Taxa de serviço"] ?? cliente.taxa_servico) || 0,
        cliente["Retenção na fonte"] ?? cliente.retencao_fonte ?? null,
        Number(cliente["Taxa de retenção"] ?? cliente.taxa_retencao) || 0,
        cliente["Tipo de sujeito"] ?? cliente.tipo_sujeito ?? null,
        cliente["Mensagem de alerta"] ?? cliente.mensagem_alerta ?? null,
        cliente["Vendas Canceladas"] ?? cliente.vendas_canceladas ?? null,
        cliente["Modo de pagamento padrão"] ?? cliente.modo_pagamento ?? null,
        cliente["Sexo"] ?? cliente.sexo ?? null,
        cliente["Nº de cartão de cliente"] ?? cliente.cartao_cliente ?? null,
        cliente["Data de expiração do cartão de cliente"] ?? cliente.data_expiracao_cartao ?? null,
        Number(cliente["Dias do cartão do cliente"] ?? cliente.dias_cartao) || 0,
        cliente["Regime de caixa"] ?? cliente.regime_caixa ?? null,
        cliente["Região"] ?? cliente.regiao ?? null,
        cliente["País Emissor"] ?? cliente.pais_emissor ?? null,
        cliente["Inativo"] ?? cliente.inativo ?? null,
        cliente["Grupo de Entidade"] ?? cliente.grupo_entidade ?? null,
        cliente["Excluir de envio de extracto"] ?? cliente.excluir_extracto ?? null,
      ];

      DB.run(query, values, function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
  }

  static UpdateCliente(id, cliente) {
    return new Promise((resolve, reject) => {
      const query = `
        UPDATE entidades SET
          codigo_entidade = ?,
          nome = ?,
          nome_comercial = ?,
          tipo = ?,
          morada = ?,
          codigo_postal = ?,
          cidade = ?,
          distrito = ?,
          pais = ?,
          contribuinte = ?,
          limite_credito = ?,
          valor = ?,
          limite_dias_credito = ?,
          ultima_compra = ?,
          saldo = ?,
          desconto = ?,
          comissao = ?,
          aniversario = ?,
          alerta_credito = ?,
          taxa_servico = ?,
          retencao_fonte = ?,
          taxa_retencao = ?,
          tipo_sujeito = ?,
          mensagem_alerta = ?,
          vendas_canceladas = ?,
          modo_pagamento = ?,
          sexo = ?,
          cartao_cliente = ?,
          data_expiracao_cartao = ?,
          dias_cartao = ?,
          regime_caixa = ?,
          regiao = ?,
          pais_emissor = ?,
          inativo = ?,
          grupo_entidade = ?,
          excluir_extracto = ?
        WHERE id = ?
      `;

      const values = [
        cliente.codigo_entidade ?? null,
        cliente.nome ?? null,
        cliente.nome_comercial ?? null,
        cliente.tipo ?? null,
        cliente.morada ?? null,
        cliente.codigo_postal ?? null,
        cliente.cidade ?? null,
        cliente.distrito ?? null,
        cliente.pais ?? null,
        cliente.contribuinte ?? null,
        Number(cliente.limite_credito) || 0,
        Number(cliente.valor) || 0,
        Number(cliente.limite_dias_credito) || 0,
        cliente.ultima_compra ?? null,
        Number(cliente.saldo) || 0,
        Number(cliente.desconto) || 0,
        Number(cliente.comissao) || 0,
        cliente.aniversario ?? null,
        Number(cliente.alerta_credito) || 0,
        Number(cliente.taxa_servico) || 0,
        cliente.retencao_fonte ?? null,
        Number(cliente.taxa_retencao) || 0,
        cliente.tipo_sujeito ?? null,
        cliente.mensagem_alerta ?? null,
        cliente.vendas_canceladas ?? null,
        cliente.modo_pagamento ?? null,
        cliente.sexo ?? null,
        cliente.cartao_cliente ?? null,
        cliente.data_expiracao_cartao ?? null,
        Number(cliente.dias_cartao) || 0,
        cliente.regime_caixa ?? null,
        cliente.regiao ?? null,
        cliente.pais_emissor ?? null,
        cliente.inativo ?? null,
        cliente.grupo_entidade ?? null,
        cliente.excluir_extracto ?? null,
        id,
      ];

      DB.run(query, values, function (err) {
        if (err) reject(err);
        else resolve(this.changes);
      });
    });
  }

  static DeleteCliente(id) {
    return new Promise((resolve, reject) => {
      DB.run("DELETE FROM entidades WHERE id = ?", [id], function (err) {
        if (err) reject(err);
        else resolve(this.changes);
      });
    });
  }

  static DeleteAllClientes() {
    return new Promise((resolve, reject) => {
      DB.run("DELETE FROM entidades", function (err) {
        if (err) reject(err);
        else resolve(this.changes);
      });
    });
  }
}
