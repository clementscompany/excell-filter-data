import xlsx from "xlsx";
import { DbModule } from "../database/models/database.module.js";

const MAPA_COLUNAS = {
  "Cód. Entidade": "codigo_entidade",
  "Cód.Entidade": "codigo_entidade",
  "codigo_entidade": "codigo_entidade",
  "Nome": "nome",
  "nome": "nome",
  "Nome Comercial": "nome_comercial",
  "NomeComercial": "nome_comercial",
  "nome_comercial": "nome_comercial",
  "Tipo": "tipo",
  "tipo": "tipo",
  "Morada": "morada",
  "morada": "morada",
  "Código Postal": "codigo_postal",
  "Codigo Postal": "codigo_postal",
  "codigo_postal": "codigo_postal",
  "Cidade": "cidade",
  "cidade": "cidade",
  "Distrito": "distrito",
  "distrito": "distrito",
  "País": "pais",
  "Pais": "pais",
  "pais": "pais",
  "Contribuinte": "contribuinte",
  "NIF": "contribuinte",
  "contribuinte": "contribuinte",
  "Limite de crédito": "limite_credito",
  "Limite de credito": "limite_credito",
  "LimiteCredito": "limite_credito",
  "limite_credito": "limite_credito",
  "Valor:": "valor",
  "Valor": "valor",
  "valor": "valor",
  "Limite de dias de crédito": "limite_dias_credito",
  "Limite de dias de credito": "limite_dias_credito",
  "limite_dias_credito": "limite_dias_credito",
  "Última compra": "ultima_compra",
  "Ultima compra": "ultima_compra",
  "ultima_compra": "ultima_compra",
  "Saldo": "saldo",
  "saldo": "saldo",
  "Desconto": "desconto",
  "desconto": "desconto",
  "Comissão": "comissao",
  "Comissao": "comissao",
  "comissao": "comissao",
  "Aniversário": "aniversario",
  "Aniversario": "aniversario",
  "aniversario": "aniversario",
  "Alerta de crédito": "alerta_credito",
  "Alerta de credito": "alerta_credito",
  "alerta_credito": "alerta_credito",
  "Taxa de serviço": "taxa_servico",
  "Taxa de servico": "taxa_servico",
  "taxa_servico": "taxa_servico",
  "Retenção na fonte": "retencao_fonte",
  "Retencao na fonte": "retencao_fonte",
  "retencao_fonte": "retencao_fonte",
  "Taxa de retenção": "taxa_retencao",
  "Taxa de retencao": "taxa_retencao",
  "taxa_retencao": "taxa_retencao",
  "Tipo de sujeito": "tipo_sujeito",
  "tipo_sujeito": "tipo_sujeito",
  "Mensagem de alerta": "mensagem_alerta",
  "mensagem_alerta": "mensagem_alerta",
  "Vendas Canceladas": "vendas_canceladas",
  "vendas_canceladas": "vendas_canceladas",
  "Modo de pagamento padrão": "modo_pagamento",
  "Modo de pagamento": "modo_pagamento",
  "modo_pagamento": "modo_pagamento",
  "Sexo": "sexo",
  "sexo": "sexo",
  "Nº de cartão de cliente": "cartao_cliente",
  "Nº cartão cliente": "cartao_cliente",
  "Numero de cartao cliente": "cartao_cliente",
  "cartao_cliente": "cartao_cliente",
  "Data de expiração do cartão de cliente": "data_expiracao_cartao",
  "Data de expiração do cartão": "data_expiracao_cartao",
  "data_expiracao_cartao": "data_expiracao_cartao",
  "Dias do cartão do cliente": "dias_cartao",
  "Dias do cartão": "dias_cartao",
  "dias_cartao": "dias_cartao",
  "Regime de caixa": "regime_caixa",
  "regime_caixa": "regime_caixa",
  "Região": "regiao",
  "Regiao": "regiao",
  "regiao": "regiao",
  "País Emissor": "pais_emissor",
  "Pais Emissor": "pais_emissor",
  "pais_emissor": "pais_emissor",
  "Inativo": "inativo",
  "inativo": "inativo",
  "Grupo de Entidade": "grupo_entidade",
  "grupo_entidade": "grupo_entidade",
  "Excluir de envio de extracto": "excluir_extracto",
  "Excluir extracto": "excluir_extracto",
  "excluir_extracto": "excluir_extracto",
};

export class UploadController {
  static normalizeValue(val) {
    if (val === null || val === undefined) return "";
    return String(val).trim();
  }

  static isEmptyValue(val) {
    const n = UploadController.normalizeValue(val);
    return n === "" || n === "0" || n === "null" || n === "undefined";
  }

  static normalizarLinhaExcel(row) {
    const out = {};
    for (const k of Object.keys(row || {})) {
      const val = row[k];
      const chave = k.trim();
      const colBD = MAPA_COLUNAS[chave];
      if (colBD) {
        if (!UploadController.isEmptyValue(val) || !(colBD in out)) {
          out[colBD] = val;
        }
      } else {
        out[chave] = val;
      }
    }
    return out;
  }

  static unificarContato(existenteBD, novoNormalizado) {
    const keys = new Set([
      ...Object.keys(existenteBD || {}),
      ...Object.keys(novoNormalizado || {}),
    ]);
    const merged = { ...(existenteBD || {}) };
    for (const k of keys) {
      const existVal = merged[k];
      const novoVal = novoNormalizado?.[k];
      if (UploadController.isEmptyValue(existVal) && !UploadController.isEmptyValue(novoVal)) {
        merged[k] = novoVal;
      }
    }
    return merged;
  }

  static async uploadFile(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Nenhum arquivo enviado." });
      }

      const workbook = xlsx.readFile(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const rows = xlsx.utils.sheet_to_json(worksheet, { defval: "" });

      if (rows.length === 0) {
        return res.status(400).json({ error: "Arquivo vazio ou sem dados válidos." });
      }

      const linhasNormalizadas = rows.map(UploadController.normalizarLinhaExcel);

      const mapaArquivo = new Map();
      const duplicadosNoArquivo = [];
      let semContribuinte = 0;

      for (const row of linhasNormalizadas) {
        const contribuinte = UploadController.normalizeValue(row.contribuinte);
        const nome = UploadController.normalizeValue(row.nome);
        const cod = UploadController.normalizeValue(row.codigo_entidade);

        // Remove clientes sem contribuinte
        if (!contribuinte) {
          semContribuinte++;
          continue;
        }


        let key = contribuinte
          ? `__c__${contribuinte}`
          : `__n__${nome}__${cod || Math.random()}`;

        if (mapaArquivo.has(key)) {
          const existente = mapaArquivo.get(key);
          const unificado = UploadController.unificarContato(existente, row);
          mapaArquivo.set(key, unificado);
          duplicadosNoArquivo.push({
            contribuinte: contribuinte || "",
            nome: nome || "",
            motivo: contribuinte
              ? "Contribuinte duplicado no arquivo"
              : "Nome/código duplicado (sem contribuinte)",
          });
        } else {
          mapaArquivo.set(key, row);
        }
      }

      const registrosUnicosArquivo = Array.from(mapaArquivo.values());

      const allDB = await DbModule.GetAllClientes();
      const dbPorContribuinte = new Map();
      for (const c of allDB) {
        const contrib = UploadController.normalizeValue(c.contribuinte);
        if (contrib) dbPorContribuinte.set(contrib, c);
      }

      let novos = 0;
      let atualizados = 0;
      const erros = [];


      for (const row of registrosUnicosArquivo) {
        try {
          const contribuinte = UploadController.normalizeValue(row.contribuinte);
          const nomeArq = UploadController.normalizeValue(row.nome);
          const codArq = UploadController.normalizeValue(row.codigo_entidade);

          let dbRegistro = null;
          if (contribuinte && dbPorContribuinte.has(contribuinte)) {
            dbRegistro = dbPorContribuinte.get(contribuinte);
          } else {
            for (const c of allDB) {
              const dbNome = UploadController.normalizeValue(c.nome);
              const dbCod = UploadController.normalizeValue(c.codigo_entidade);
              const nomeMatch = dbNome && nomeArq && dbNome.toLowerCase() === nomeArq.toLowerCase();
              const codMatch = dbCod && codArq && dbCod === codArq;
              if (nomeMatch || codMatch) {
                dbRegistro = c;
                break;
              }
            }
          }

          if (dbRegistro) {
            const merged = UploadController.unificarContato(dbRegistro, row);
            await DbModule.UpdateCliente(dbRegistro.id, merged);
            atualizados++;
          } else {
            await DbModule.InsertCliente(row);
            novos++;
          }
        } catch (err) {
          console.error("Erro ao processar linha:", err);
          erros.push({
            contribuinte: row?.contribuinte || "",
            nome: row?.nome || "",
            erro: err.message || String(err),
          });
        }
      }

      const stats = await DbModule.GetStats();

      res.status(200).json({
        message: "Arquivo processado com sucesso",
        resumo: {
          total_no_arquivo: rows.length,
          unicos_no_arquivo: registrosUnicosArquivo.length,
          sem_contribuinte_no_arquivo: semContribuinte,
          duplicados_no_arquivo: duplicadosNoArquivo.length,
          novos_registros: novos,
          registros_atualizados: atualizados,
          total_erros: erros.length,
          total_bd: stats?.total ?? 0,
        },
        duplicados_no_arquivo: duplicadosNoArquivo,
        erros,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        error: "Erro ao processar planilha: " + (error.message || String(error)),
      });
    }
  }
}
