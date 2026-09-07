import xlsx from "xlsx";
import path from "path";
import os from "os";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

import { DbModule } from "../server/database/models/database.module.js";
import { UploadController } from "../server/controller/upload.controller.js";
import { ContatoController } from "../server/controller/contato.controller.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function criarPlanilha(dados, caminho) {
  const ws = xlsx.utils.json_to_sheet(dados);
  const wb = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(wb, ws, "Entidades");
  xlsx.writeFile(wb, caminho);
}

function makeFakeReq(file) {
  return { file };
}
function makeFakeRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    send(data) {
      this.body = data;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
    end(data) {
      this.bodyRaw = data;
      return this;
    },
    setHeader() {
      return this;
    },
  };
  return res;
}

function assert(cond, msg) {
  if (!cond) {
    console.error("❌ FALHA:", msg);
    process.exitCode = 1;
    throw new Error(msg);
  }
  console.log("✅", msg);
}

async function main() {
  console.log("\n=== INICIANDO TESTES AUTOMATIZADOS ===\n");
  await sleep(500);

  console.log("1. Limpando dados antigos para teste limpo...");
  await DbModule.DeleteAllClientes();
  let s = await DbModule.GetStats();
  assert(s.total === 0, "Banco de dados vazio após limpeza");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "siproa-test-"));

  const planilha1 = path.join(tmpDir, "lista1.xlsx");
  criarPlanilha(
    [
      {
        "Cód. Entidade": "CLI-001",
        Nome: "João Silva",
        "Nome Comercial": "João LTDA",
        Tipo: "Cliente",
        Cidade: "Lisboa",
        País: "Portugal",
        Contribuinte: "123456789",
        "Limite de crédito": 5000,
        Inativo: "Não",
      },
      {
        "Cód. Entidade": "CLI-002",
        Nome: "Maria Santos",
        Cidade: "Porto",
        País: "Portugal",
        Contribuinte: "987654321",
        Morada: "Rua A, 123",
        Inativo: "Não",
      },
      {
        "Cód. Entidade": "CLI-001",
        Nome: "João Silva",
        Contribuinte: "123456789",
        "Desconto": 10,
        Sexo: "Masculino",
      },
    ],
    planilha1,
  );
  console.log("2. Criada planilha1 com 3 linhas (1 duplicado interno)...");

  const res1 = makeFakeRes();
  await UploadController.uploadFile(makeFakeReq({ path: planilha1 }), res1);
  assert(res1.statusCode === 200, "Upload 1 retornou status 200");
  const body1 = res1.body;
  assert(!!body1.resumo, "Retorno contém resumo");
  assert(body1.resumo.total_no_arquivo === 3, "Total no arquivo = 3");
  assert(body1.resumo.unicos_no_arquivo === 2, "Únicos no arquivo = 2 (1 duplicado)");
  assert(body1.resumo.duplicados_no_arquivo === 1, "1 duplicado interno detectado");
  assert(body1.resumo.novos_registros === 2, "2 novos registros inseridos");
  assert(body1.resumo.registros_atualizados === 0, "0 registros atualizados");

  s = await DbModule.GetStats();
  assert(s.total === 2, "Banco agora tem 2 registros");

  const joao = await DbModule.GetClienteByContribuinte("123456789");
  assert(!!joao, "João Silva existe por contribuinte");
  assert(joao.nome === "João Silva", "Nome de João correto");
  assert(joao.cidade === "Lisboa", "Cidade de João = Lisboa (dado da 1ª ocorrência)");
  assert(Number(joao.desconto) === 10, "Desconto 10% do duplicado foi unificado (campo vazio preenchido)");
  assert(joao.sexo === "Masculino", "Sexo do duplicado foi unificado");
  console.log("   -> Deduplicação e unificação dentro do arquivo funcionou!");

  const planilha2 = path.join(tmpDir, "lista2.xlsx");
  criarPlanilha(
    [
      {
        "Cód. Entidade": "CLI-001",
        Nome: "João Silva",
        Contribuinte: "123456789",
        "Nome Comercial": "João & Filhos",
        Cidade: "",
        Telefone: "",
        "Comissão": 5,
      },
      {
        "Cód. Entidade": "CLI-003",
        Nome: "Pedro Costa",
        Contribuinte: "555666777",
        Cidade: "Braga",
        País: "Portugal",
        Inativo: "Sim",
      },
      {
        Nome: "Maria Santos",
        Cidade: "Porto",
        Distrito: "Porto",
        "Modo de pagamento padrão": "Transferência",
      },
    ],
    planilha2,
  );
  console.log("\n3. Criada planilha2 (3 linhas: 2 duplicados com BD, 1 novo)...");

  const res2 = makeFakeRes();
  await UploadController.uploadFile(makeFakeReq({ path: planilha2 }), res2);
  assert(res2.statusCode === 200, "Upload 2 retornou 200");
  const body2 = res2.body;
  assert(body2.resumo.total_no_arquivo === 3, "3 linhas no arquivo 2");
  assert(body2.resumo.novos_registros === 1, "Somente 1 novo registro (Pedro)");
  assert(body2.resumo.registros_atualizados >= 1, "Registros existentes atualizados");

  s = await DbModule.GetStats();
  assert(s.total === 3, "Banco agora tem 3 registros");

  const joao2 = await DbModule.GetClienteByContribuinte("123456789");
  assert(joao2.nome_comercial === "João LTDA", "Nome comercial 'João LTDA' é preservado (não sobrescrito) — a unificação só preenche campos vazios");
  assert(Number(joao2.comissao) === 5, "Comissão de João foi unificada (antes vazia → 5)");
  assert(joao2.cidade === "Lisboa", "Cidade Lisboa NÃO foi sobrescrita por vazio (preserva dado não vazio)");

  const maria = await DbModule.GetClienteByContribuinte("987654321");
  assert(!!maria, "Maria continua no banco");
  assert(maria.distrito === "Porto", "Distrito do Porto adicionado por match de nome");
  assert(maria.modo_pagamento === "Transferência", "Modo de pagamento unificado por nome");

  const pedro = await DbModule.GetClienteByContribuinte("555666777");
  assert(!!pedro, "Pedro Costa foi adicionado como novo");
  const pedroInativo = String(pedro.inativo || "").toLowerCase();
  assert(pedroInativo === "sim" || pedroInativo === "true" || pedro.inativo === 1, "Pedro é inativo");

  const estatReq = {};
  const estatRes = makeFakeRes();
  await ContatoController.estatisticas(estatReq, estatRes);
  s = estatRes.body;
  assert(s.inativos === 1, "1 inativo contabilizado nas estatísticas");
  assert(s.ativos === 2, "2 ativos contabilizados");
  console.log("   -> Deduplicação cruzada com banco e unificação por nome/contribuinte funcionou!");

  console.log("\n4. Testando listagem paginada + filtros...");
  const listReq = { query: { search: "", inativos: "todos", page: "1", limit: "10" } };
  const listRes = makeFakeRes();
  await ContatoController.listarTodos(listReq, listRes);
  assert(listRes.statusCode === 200, "Listar todos retornou 200");
  assert(listRes.body.total === 3, "Listagem tem 3 registros");

  const searchReq = { query: { search: "joão", inativos: "todos", page: "1", limit: "10" } };
  const searchRes = makeFakeRes();
  await ContatoController.listarTodos(searchReq, searchRes);
  assert(searchRes.body.total === 1, `Busca por 'joão' retorna 1 (foi ${searchRes.body.total})`);

  const inatReq = { query: { search: "", inativos: "inativos", page: "1", limit: "10" } };
  const inatRes = makeFakeRes();
  await ContatoController.listarTodos(inatReq, inatRes);
  assert(inatRes.body.total === 1, "Filtro de inativos retorna 1 registro");

  console.log("\n5. Testando atualização manual e remoção...");
  const pedroId = pedro.id;
  const updateReq = { params: { id: String(pedroId) }, body: { nome: "Pedro Costa Atualizado", cidade: "Faro" } };
  const updateRes = makeFakeRes();
  await ContatoController.atualizar(updateReq, updateRes);
  assert(updateRes.statusCode === 200, "Atualização retornou 200");
  const pedroAtual = await DbModule.GetClienteById(pedroId);
  assert(pedroAtual.nome === "Pedro Costa Atualizado", "Nome de Pedro atualizado");
  assert(pedroAtual.cidade === "Faro", "Cidade de Pedro atualizada para Faro");

  const deleteReq = { params: { id: String(pedroId) } };
  const deleteRes = makeFakeRes();
  await ContatoController.deletar(deleteReq, deleteRes);
  assert(deleteRes.statusCode === 200, "Delete retornou 200");
  s = await DbModule.GetStats();
  assert(s.total === 2, "Total caiu para 2 após remover Pedro");

  console.log("\n6. Testando geração de Excel para download...");
  const dlReq = { query: { search: "", inativos: "todos" } };
  const dlRes = makeFakeRes();
  await ContatoController.downloadExcel(dlReq, dlRes);
  assert(!!dlRes.bodyRaw && dlRes.bodyRaw.length > 0, "Download gerou buffer com dados");

  console.log("\n7. Testando upload sem arquivo...");
  const noFileRes = makeFakeRes();
  await UploadController.uploadFile({}, noFileRes);
  assert(noFileRes.statusCode === 400, "Upload sem arquivo retorna 400");

  console.log("\n8. Testando upload de arquivo vazio...");
  const emptyPath = path.join(tmpDir, "vazio.xlsx");
  criarPlanilha([], emptyPath);
  const emptyRes = makeFakeRes();
  await UploadController.uploadFile(makeFakeReq({ path: emptyPath }), emptyRes);
  assert(emptyRes.statusCode === 400, "Upload de arquivo vazio retorna 400");

  console.log("\n9. Restaurando banco para estado inicial (limpando dados de teste)...");
  await DbModule.DeleteAllClientes();

  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log("\n========================================");
  console.log("🎉 TODOS OS TESTES PASSARAM COM SUCESSO!");
  console.log("========================================\n");
}

main().catch((e) => {
  console.error("\n💥 ERRO NOS TESTES:", e.message);
  console.error(e.stack);
  process.exit(1);
});
