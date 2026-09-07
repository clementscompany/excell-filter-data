import xlsx from "xlsx";
import { DbModule } from "../database/models/database.module.js";

export class ContatoController {
  static async listarTodos(req, res) {
    try {
      const { search = "", inativos = "todos", page = 1, limit = 50 } = req.query;
      let rows = await DbModule.GetAllClientes();

      if (inativos === "ativos") {
        rows = rows.filter(
          (r) =>
            !(
              String(r.inativo || "").toLowerCase() === "sim" ||
              String(r.inativo || "").toLowerCase() === "true" ||
              r.inativo === 1 ||
              r.inativo === "1"
            ),
        );
      } else if (inativos === "inativos") {
        rows = rows.filter((r) => {
          const v = String(r.inativo || "").toLowerCase();
          return v === "sim" || v === "true" || r.inativo === 1 || r.inativo === "1";
        });
      }

      if (search) {
        const s = String(search).toLowerCase();
        rows = rows.filter((r) => {
          return (
            String(r.nome || "").toLowerCase().includes(s) ||
            String(r.nome_comercial || "").toLowerCase().includes(s) ||
            String(r.contribuinte || "").toLowerCase().includes(s) ||
            String(r.codigo_entidade || "").toLowerCase().includes(s) ||
            String(r.cidade || "").toLowerCase().includes(s) ||
            String(r.email || "").toLowerCase().includes(s) ||
            String(r.morada || "").toLowerCase().includes(s)
          );
        });
      }

      const total = rows.length;
      const pageNum = Math.max(1, Number(page) || 1);
      const limitNum = Math.max(1, Math.min(500, Number(limit) || 50));
      const offset = (pageNum - 1) * limitNum;
      const paginados = rows.slice(offset, offset + limitNum);

      res.json({
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        data: paginados,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao listar contatos: " + (err.message || String(err)) });
    }
  }

  static async obterPorId(req, res) {
    try {
      const { id } = req.params;
      const row = await DbModule.GetClienteById(Number(id));
      if (!row) {
        return res.status(404).json({ error: "Contato não encontrado" });
      }
      res.json(row);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao obter contato" });
    }
  }

  static async atualizar(req, res) {
    try {
      const { id } = req.params;
      const data = req.body || {};
      const existente = await DbModule.GetClienteById(Number(id));
      if (!existente) {
        return res.status(404).json({ error: "Contato não encontrado" });
      }
      const merged = { ...existente };
      for (const k of Object.keys(data)) {
        const v = data[k];
        if (v !== undefined && v !== null && String(v).trim() !== "") {
          merged[k] = v;
        } else if (k in data && data[k] === "") {
          merged[k] = "";
        }
      }
      await DbModule.UpdateCliente(Number(id), merged);
      const atualizado = await DbModule.GetClienteById(Number(id));
      res.json({ message: "Atualizado com sucesso", data: atualizado });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao atualizar: " + (err.message || String(err)) });
    }
  }

  static async deletar(req, res) {
    try {
      const { id } = req.params;
      const existente = await DbModule.GetClienteById(Number(id));
      if (!existente) {
        return res.status(404).json({ error: "Contato não encontrado" });
      }
      await DbModule.DeleteCliente(Number(id));
      res.json({ message: "Removido com sucesso" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao remover: " + (err.message || String(err)) });
    }
  }

  static async deletarTodos(req, res) {
    try {
      await DbModule.DeleteAllClientes();
      res.json({ message: "Todos os contatos foram removidos" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao limpar dados: " + (err.message || String(err)) });
    }
  }

  static async estatisticas(req, res) {
    try {
      const stats = await DbModule.GetStats();
      const todos = await DbModule.GetAllClientes();
      const cidades = new Set();
      const paises = new Set();
      for (const r of todos) {
        if (r.cidade) cidades.add(String(r.cidade).trim());
        if (r.pais) paises.add(String(r.pais).trim());
      }
      res.json({
        total: stats?.total ?? 0,
        com_contribuinte: stats?.com_contribuinte ?? 0,
        inativos: stats?.inativos ?? 0,
        ativos: (stats?.total ?? 0) - (stats?.inativos ?? 0),
        cidades: cidades.size,
        paises: paises.size,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao obter estatísticas" });
    }
  }

  static async downloadExcel(req, res) {
    try {
      const { inativos = "todos", search = "" } = req.query;
      let rows = await DbModule.GetAllClientes();

      if (inativos === "ativos") {
        rows = rows.filter(
          (r) =>
            !(
              String(r.inativo || "").toLowerCase() === "sim" ||
              String(r.inativo || "").toLowerCase() === "true" ||
              r.inativo === 1 ||
              r.inativo === "1"
            ),
        );
      } else if (inativos === "inativos") {
        rows = rows.filter((r) => {
          const v = String(r.inativo || "").toLowerCase();
          return v === "sim" || v === "true" || r.inativo === 1 || r.inativo === "1";
        });
      }

      if (search) {
        const s = String(search).toLowerCase();
        rows = rows.filter((r) => {
          return (
            String(r.nome || "").toLowerCase().includes(s) ||
            String(r.nome_comercial || "").toLowerCase().includes(s) ||
            String(r.contribuinte || "").toLowerCase().includes(s) ||
            String(r.codigo_entidade || "").toLowerCase().includes(s)
          );
        });
      }

      const planilha = rows.map((r) => ({
        "Cód. Entidade": r.codigo_entidade ?? "",
        Nome: r.nome ?? "",
        "Nome Comercial": r.nome_comercial ?? "",
        Tipo: r.tipo ?? "",
        Morada: r.morada ?? "",
        "Código Postal": r.codigo_postal ?? "",
        Cidade: r.cidade ?? "",
        Distrito: r.distrito ?? "",
        País: r.pais ?? "",
        Contribuinte: r.contribuinte ?? "",
        "Limite de crédito": r.limite_credito ?? 0,
        "Valor:": r.valor ?? 0,
        "Limite de dias de crédito": r.limite_dias_credito ?? 0,
        "Última compra": r.ultima_compra ?? "",
        Saldo: r.saldo ?? 0,
        Desconto: r.desconto ?? 0,
        Comissão: r.comissao ?? 0,
        Aniversário: r.aniversário ?? "",
        "Alerta de crédito": r.alerta_credito ?? 0,
        "Taxa de serviço": r.taxa_servico ?? 0,
        "Retenção na fonte": r.retencao_fonte ?? "",
        "Taxa de retenção": r.taxa_retencao ?? 0,
        "Tipo de sujeito": r.tipo_sujeito ?? "",
        "Mensagem de alerta": r.mensagem_alerta ?? "",
        "Vendas Canceladas": r.vendas_canceladas ?? "",
        "Modo de pagamento padrão": r.modo_pagamento ?? "",
        Sexo: r.sexo ?? "",
        "Nº de cartão de cliente": r.cartao_cliente ?? "",
        "Data de expiração do cartão de cliente": r.data_expiracao_cartao ?? "",
        "Dias do cartão do cliente": r.dias_cartao ?? 0,
        "Regime de caixa": r.regime_caixa ?? "",
        Região: r.regiao ?? "",
        "País Emissor": r.pais_emissor ?? "",
        Inativo: r.inativo ?? "",
        "Grupo de Entidade": r.grupo_entidade ?? "",
        "Excluir de envio de extracto": r.excluir_extracto ?? "",
      }));

      const wb = xlsx.utils.book_new();
      const ws = xlsx.utils.json_to_sheet(planilha);

      const colunas = Object.keys(planilha[0] || {});
      ws["!cols"] = colunas.map((c) => ({ wch: Math.min(40, Math.max(12, c.length + 4)) }));

      xlsx.utils.book_append_sheet(wb, ws, "Contatos");

      const data = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
      const filename = `contatos_unificados_${new Date().toISOString().slice(0, 10)}.xlsx`;

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("Content-Length", data.length);
      res.end(Buffer.from(data));
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao gerar Excel: " + (err.message || String(err)) });
    }
  }
}
