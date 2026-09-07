import { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const VIEW = { DASH: "dash", IMPORT: "import", CONTATOS: "contatos", EXPORT: "export" };

function Sidebar({ view, setView }) {
  const items = [
    { id: VIEW.DASH, label: "Dashboard", icon: "bi-speedometer2" },
    { id: VIEW.IMPORT, label: "Importar Planilha", icon: "bi-cloud-upload-fill" },
    { id: VIEW.CONTATOS, label: "Lista de Contatos", icon: "bi-people-fill" },
    { id: VIEW.EXPORT, label: "Exportar Unificado", icon: "bi-file-earmark-spreadsheet-fill" },
  ];
  return (
    <aside
      className="d-flex flex-column h-100 p-3"
      style={{ width: 260, background: "#fff", borderRight: "1px solid #eef0f4" }}
    >
      <div className="d-flex align-items-center gap-3 mb-4 px-2 py-3">
        <div
          className="d-flex align-items-center justify-content-center rounded-3"
          style={{
            width: 44,
            height: 44,
            background: "linear-gradient(135deg,#4f46e5,#ec4899)",
            color: "#fff",
          }}
        >
          <i className="bi bi-diagram-3-fill fs-4"></i>
        </div>
        <div>
          <div className="fw-bold" style={{ color: "#111827", fontSize: 18 }}>
            ARCAM
          </div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>Gestão de Contatos</div>
        </div>
      </div>

      <nav className="d-flex flex-column gap-1 flex-grow-1">
        {items.map((it) => (
          <a
            key={it.id}
            className={"sidebar-link " + (view === it.id ? "active" : "")}
            onClick={() => setView(it.id)}
          >
            <i className={"bi " + it.icon} style={{ fontSize: 18 }}></i>
            <span>{it.label}</span>
          </a>
        ))}
      </nav>

      <div className="mt-3 p-3 rounded-4" style={{ background: "#eef2ff" }}>
        <div className="d-flex align-items-center gap-2 mb-2">
          <i className="bi bi-info-circle-fill" style={{ color: "#4f46e5" }}></i>
          <small className="fw-semibold" style={{ color: "#4338ca" }}>
            Dica
          </small>
        </div>
        <p className="small mb-0" style={{ color: "#4338ca" }}>
          Importe múltiplas planilhas Excel. Os contatos duplicados serão unificados
          automaticamente pela chave de Contribuinte ou Nome.
        </p>
      </div>
    </aside>
  );
}

function StatCard({ icon, label, value, iconBg }) {
  return (
    <div className="card stat-card p-4 h-100">
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div
          className="d-flex align-items-center justify-content-center rounded-3"
          style={{ width: 48, height: 48, background: iconBg }}
        >
          <i className={"bi " + icon} style={{ fontSize: 22, color: "#fff" }}></i>
        </div>
      </div>
      <div className="mb-1" style={{ fontSize: 28, fontWeight: 700, color: "#111827" }}>
        {value.toLocaleString("pt-BR")}
      </div>
      <div className="text-muted small">{label}</div>
    </div>
  );
}

function Dashboard({ refresh }) {
  const [stats, setStats] = useState({ total: 0, ativos: 0, inativos: 0, cidades: 0, paises: 0, com_contribuinte: 0 });

  useEffect(() => {
    api.getStats().then(setStats).catch(console.error);
  }, [refresh]);

  return (
    <div className="p-4">
      <div className="gradient-header mb-4">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
          <div>
            <h2 className="mb-1 fw-bold">
              <i className="bi bi-people-fill me-2"></i>Seja bem-vindo
            </h2>
            <p className="mb-0 opacity-90">
              Unifique suas listas de contatos, deduplique automaticamente e exporte uma lista única
              consolidada.
            </p>
          </div>
          <div className="d-flex gap-2">
            <div className="bg-gradient bg-opacity-20 rounded-3 px-4 py-3 backdrop-blur">
              <div className="small opacity-90">Última atualização</div>
              <div className="fw-semibold">{new Date().toLocaleString("pt-BR")}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <StatCard
            icon="bi-people-fill"
            label="Total de Contatos"
            value={stats.total || 0}
            iconBg="linear-gradient(135deg,#4f46e5,#6366f1)"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            icon="bi-person-check-fill"
            label="Contatos Ativos"
            value={stats.ativos || 0}
            iconBg="linear-gradient(135deg,#10b981,#059669)"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            icon="bi-person-slash"
            label="Contatos Inativos"
            value={stats.inativos || 0}
            iconBg="linear-gradient(135deg,#f59e0b,#d97706)"
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            icon="bi-person-badge-fill"
            label="Com Contribuinte"
            value={stats.com_contribuinte || 0}
            iconBg="linear-gradient(135deg,#ec4899,#be185d)"
          />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <div className="card p-4 h-100">
            <h5 className="fw-semibold mb-3">
              <i className="bi bi-map me-2" style={{ color: "#4f46e5" }}></i>
              Cobertura Geográfica
            </h5>
            <div className="d-flex gap-3">
              <div className="flex-grow-1 rounded-3 p-3" style={{ background: "#eef2ff" }}>
                <div className="small text-muted">Cidades distintas</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#4338ca" }}>
                  {stats.cidades || 0}
                </div>
              </div>
              <div className="flex-grow-1 rounded-3 p-3" style={{ background: "#ecfdf5" }}>
                <div className="small text-muted">Países distintos</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#047857" }}>
                  {stats.paises || 0}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-6">
          <div className="card p-4 h-100">
            <h5 className="fw-semibold mb-3">
              <i className="bi bi-lightbulb me-2" style={{ color: "#f59e0b" }}></i>
              Como funciona?
            </h5>
            <ol className="mb-0 ps-3" style={{ color: "#4b5563" }}>
              <li className="mb-2">
                Vá em <strong>Importar Planilha</strong> e envie seus arquivos Excel (.xlsx).
              </li>
              <li className="mb-2">
                O sistema detecta duplicados por <strong>Contribuinte</strong> ou{" "}
                <strong>Nome</strong> e unifica os campos vazios automaticamente.
              </li>
              <li className="mb-2">
                Gerencie e edite contatos em <strong>Lista de Contatos</strong>.
              </li>
              <li>
                Exporte a lista consolidada em <strong>Exportar Unificado</strong>.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function Importar({ onImported }) {
  const [dragover, setDragover] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [error, setError] = useState(null);
  const [ref, setRef] = useState(null);

  async function handleFile(file) {
    if (!file) return;
    setError(null);
    setLastResult(null);
    setProgress(0);
    setUploading(true);
    try {
      const res = await api.uploadExcel(file, setProgress);
      setLastResult(res);
      onImported?.(res);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }

  return (
    <div className="p-4">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">
          <i className="bi bi-cloud-upload-fill me-2" style={{ color: "#4f46e5" }}></i>
          Importar Planilha de Contatos
        </h3>
        <p className="text-muted mb-0">
          Envie arquivos .xlsx, .xls ou .csv com a estrutura padrão de Entidades.
        </p>
      </div>

      <div
        className={"dropzone mb-4 " + (dragover ? "dragover" : "")}
        onClick={() => ref && ref.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragover(true);
        }}
        onDragLeave={() => setDragover(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragover(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
      >
        <input
          ref={(el) => setRef(el)}
          type="file"
          accept=".xlsx,.xls,.csv"
          style={{ display: "none" }}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <i
          className="bi bi-cloud-arrow-up-fill mb-3 d-inline-block"
          style={{ fontSize: 56, color: "#6366f1" }}
        ></i>
        <h5 className="fw-bold mb-2" style={{ color: "#1e1b4b" }}>
          Arraste e solte sua planilha aqui
        </h5>
        <p className="mb-0 text-muted">
          ou <strong className="text-primary">clique para selecionar</strong> um arquivo
        </p>
        <div className="small text-muted mt-3">
          Formatossuportados: .xlsx, .xls, .csv — Tamanho máximo: 50MB
        </div>
      </div>

      {uploading && (
        <div className="card p-4 mb-4">
          <div className="d-flex justify-content-between small mb-2">
            <span className="fw-semibold">
              <i className="bi bi-arrow-repeat me-2 spinner-border spinner-border-sm"></i>
              Enviando e processando planilha...
            </span>
            <span>{progress}%</span>
          </div>
          <div className="progress" style={{ height: 10, borderRadius: 10 }}>
            <div
              className="progress-bar"
              style={{ width: progress + "%", background: "linear-gradient(90deg,#4f46e5,#ec4899)" }}
            ></div>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger d-flex align-items-center">
          <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
          <div>{error}</div>
        </div>
      )}

      {lastResult && (
        <div className="card p-4">
          <div className="d-flex align-items-center gap-2 mb-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-3 me-2"
              style={{ width: 40, height: 40, background: "#ecfdf5", color: "#059669" }}
            >
              <i className="bi bi-check2-all fs-4"></i>
            </div>
            <div>
              <h5 className="fw-bold mb-0">Processamento concluído com sucesso</h5>
              <p className="text-muted small mb-0">{lastResult.message}</p>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6 col-md-3">
              <div className="rounded-3 p-3" style={{ background: "#f3f4f6" }}>
                <div className="small text-muted">Total no arquivo</div>
                <div className="fw-bold fs-5">{lastResult.resumo.total_no_arquivo}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="rounded-3 p-3" style={{ background: "#eef2ff" }}>
                <div className="small text-muted">Únicos</div>
                <div className="fw-bold fs-5" style={{ color: "#4338ca" }}>
                  {lastResult.resumo.unicos_no_arquivo}
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="rounded-3 p-3" style={{ background: "#ecfdf5" }}>
                <div className="small text-muted">Novos registros</div>
                <div className="fw-bold fs-5" style={{ color: "#047857" }}>
                  {lastResult.resumo.novos_registros}
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="rounded-3 p-3" style={{ background: "#fffbeb" }}>
                <div className="small text-muted">Atualizados</div>
                <div className="fw-bold fs-5" style={{ color: "#b45309" }}>
                  {lastResult.resumo.registros_atualizados}
                </div>
              </div>
            </div>
          </div>

          {(lastResult.duplicados_no_arquivo?.length > 0 ||
            lastResult.erros?.length > 0) && (
              <ul className="nav nav-tabs mb-3" role="tablist">
                {lastResult.duplicados_no_arquivo?.length > 0 && (
                  <li className="nav-item">
                    <button
                      className="nav-link active"
                      data-bs-toggle="tab"
                      data-bs-target="#dupTab"
                      type="button"
                    >
                      <i className="bi bi-files me-1"></i>
                      Duplicados detectados ({lastResult.duplicados_no_arquivo.length})
                    </button>
                  </li>
                )}
                {lastResult.erros?.length > 0 && (
                  <li className="nav-item">
                    <button
                      className={"nav-link " + (lastResult.duplicados_no_arquivo?.length ? "" : "active")}
                      data-bs-toggle="tab"
                      data-bs-target="#errTab"
                      type="button"
                    >
                      <i className="bi bi-exclamation-diamond me-1"></i>
                      Erros ({lastResult.erros.length})
                    </button>
                  </li>
                )}
              </ul>
            )}

          {lastResult.duplicados_no_arquivo?.length > 0 && (
            <div className="tab-content">
              <div className="tab-pane fade show active table-responsive" id="dupTab">
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>Contribuinte</th>
                      <th>Nome</th>
                      <th>Motivo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lastResult.duplicados_no_arquivo.slice(0, 50).map((d, i) => (
                      <tr key={i}>
                        <td>{d.contribuinte || <em className="text-muted">—</em>}</td>
                        <td className="fw-medium">{d.nome}</td>
                        <td>
                          <span className="badge badge-soft-warning">{d.motivo}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {lastResult.duplicados_no_arquivo.length > 50 && (
                  <div className="small text-muted text-center">
                    +{lastResult.duplicados_no_arquivo.length - 50} duplicados adicionais não exibidos.
                  </div>
                )}
              </div>
              <div className="tab-pane fade" id="errTab">
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>Contribuinte</th>
                      <th>Nome</th>
                      <th>Erro</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lastResult.erros.map((e, i) => (
                      <tr key={i}>
                        <td>{e.contribuinte || <em className="text-muted">—</em>}</td>
                        <td className="fw-medium">{e.nome}</td>
                        <td className="text-danger small">{e.erro}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BadgeStatus({ inativo }) {
  const s = String(inativo || "").toLowerCase();
  const isInativo = s === "sim" || s === "true" || inativo === 1 || inativo === "1";
  if (isInativo)
    return (
      <span className="badge badge-soft-warning">
        <i className="bi bi-dash-circle me-1"></i>Inativo
      </span>
    );
  return (
    <span className="badge badge-soft-success">
      <i className="bi bi-check-circle me-1"></i>Ativo
    </span>
  );
}

function Contatos({ refresh, onRefresh }) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [search, setSearch] = useState("");
  const [inativos, setInativos] = useState("todos");
  const [data, setData] = useState({ total: 0, data: [], totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const r = await api.listContatos({ page, limit, search, inativos });
      setData(r);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [page, limit, search, inativos, refresh]);

  function handleEdit(row) {
    setEdit(row);
    setForm({ ...row });
  }

  async function handleSave() {
    if (!edit) return;
    setSaving(true);
    try {
      await api.updateContato(edit.id, form);
      await onRefresh?.();
      setEdit(null);
    } catch (err) {
      alert("Erro ao salvar: " + (err.message || String(err)));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    if (!confirm(`Remover contato "${row.nome}"?`)) return;
    await api.deleteContato(row.id);
    onRefresh?.();
  }

  async function handleClearAll() {
    if (!confirm("Tem certeza que deseja APAGAR TODOS os contatos? Esta ação não pode ser desfeita."))
      return;
    if (!confirm("Realmente deseja remover TODOS os contatos do banco?")) return;
    await api.deleteAll();
    onRefresh?.();
  }

  const totalPages = data.totalPages || 1;

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">
            <i className="bi bi-people-fill me-2" style={{ color: "#4f46e5" }}></i>
            Lista de Contatos
          </h3>
          <p className="text-muted mb-0">
            {loading ? "Carregando..." : `${data.total.toLocaleString("pt-BR")} contatos encontrados`}
          </p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-danger d-flex align-items-center gap-2"
            onClick={handleClearAll}
          >
            <i className="bi bi-trash"></i>Limpar Tudo
          </button>
          <button
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={() => api.downloadExcel({ search, inativos })}
          >
            <i className="bi bi-file-earmark-spreadsheet"></i>Exportar Excel
          </button>
        </div>
      </div>

      <div className="card p-4 mb-3">
        <div className="row g-3">
          <div className="col-12 col-md-5">
            <label className="small fw-semibold mb-1 d-block">Buscar</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="bi bi-search"></i>
              </span>
              <input
                className="form-control"
                placeholder="Nome, contribuinte, cidade, código..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
          <div className="col-6 col-md-2">
            <label className="small fw-semibold mb-1 d-block">Situação</label>
            <select
              className="form-select"
              value={inativos}
              onChange={(e) => {
                setInativos(e.target.value);
                setPage(1);
              }}
            >
              <option value="todos">Todos</option>
              <option value="ativos">Somente ativos</option>
              <option value="inativos">Somente inativos</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <label className="small fw-semibold mb-1 d-block">Por página</label>
            <select
              className="form-select"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
          <div className="col-12 col-md-3 d-flex align-items-end">
            <button className="btn btn-outline-secondary w-100" onClick={load}>
              <i className="bi bi-arrow-clockwise me-2"></i>Atualizar
            </button>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="table-responsive" style={{ maxHeight: "calc(100vh - 440px)", minHeight: 300 }}>
          <table className="table table-hover mb-0">
            <thead className="sticky-top">
              <tr>
                <th style={{ width: 50 }}>ID</th>
                <th>Nome</th>
                <th>Contribuinte</th>
                <th>Cidade / País</th>
                <th>Status</th>
                <th style={{ width: 160 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm me-2"></div>
                    Carregando contatos...
                  </td>
                </tr>
              ) : data.data.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    <i className="bi bi-inbox d-block fs-1 mb-2 opacity-50"></i>
                    Nenhum contato encontrado. Importe uma planilha para começar.
                  </td>
                </tr>
              ) : (
                data.data.map((r) => (
                  <tr key={r.id}>
                    <td className="text-muted">#{r.id}</td>
                    <td>
                      <div className="fw-semibold">{r.nome || <em className="text-muted">Sem nome</em>}</div>
                      <div className="small text-muted">
                        {r.codigo_entidade ? <>Cód. {r.codigo_entidade} · </> : null}
                        {r.nome_comercial}
                      </div>
                    </td>
                    <td>
                      {r.contribuinte ? (
                        <span className="badge badge-soft-primary">{r.contribuinte}</span>
                      ) : (
                        <em className="text-muted small">—</em>
                      )}
                    </td>
                    <td className="text-muted small">
                      {r.cidade}
                      {r.cidade && r.distrito ? ` / ${r.distrito}` : ""}
                      {r.pais ? ` · ${r.pais}` : ""}
                      {!r.cidade && !r.pais && <em className="text-muted">—</em>}
                    </td>
                    <td>
                      <BadgeStatus inativo={r.inativo} />
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          title="Editar"
                          onClick={() => handleEdit(r)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Remover"
                          onClick={() => handleDelete(r)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {data.totalPages > 1 && (
          <div className="card-body border-top d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div className="small text-muted">
              Página {page} de {totalPages} · {data.total} registros
            </div>
            <nav>
              <ul className="pagination mb-0">
                <li className={"page-item " + (page === 1 ? "disabled" : "")}>
                  <a className="page-link" onClick={() => setPage(1)}>
                    <i className="bi bi-chevron-double-left"></i>
                  </a>
                </li>
                <li className={"page-item " + (page === 1 ? "disabled" : "")}>
                  <a className="page-link" onClick={() => page > 1 && setPage(page - 1)}>
                    <i className="bi bi-chevron-left"></i>
                  </a>
                </li>
                {Array.from({ length: Math.min(5, totalPages) })
                  .map((_, i) => {
                    let start = Math.max(1, Math.min(totalPages - 4, page - 2));
                    return start + i;
                  })
                  .map((p) => (
                    <li key={p} className={"page-item " + (p === page ? "active" : "")}>
                      <a className="page-link" onClick={() => setPage(p)}>
                        {p}
                      </a>
                    </li>
                  ))}
                <li className={"page-item " + (page === totalPages ? "disabled" : "")}>
                  <a className="page-link" onClick={() => page < totalPages && setPage(page + 1)}>
                    <i className="bi bi-chevron-right"></i>
                  </a>
                </li>
                <li className={"page-item " + (page === totalPages ? "disabled" : "")}>
                  <a className="page-link" onClick={() => setPage(totalPages)}>
                    <i className="bi bi-chevron-double-right"></i>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>

      {edit && (
        <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-pencil-square me-2" style={{ color: "#4f46e5" }}></i>
                  Editar Contato — {edit.nome || "Sem nome"}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEdit(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <EditForm form={form} setForm={setForm} />
              </div>
              <div className="modal-footer border-0 pt-0">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEdit(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-primary d-flex align-items-center gap-2"
                  disabled={saving}
                  onClick={handleSave}
                >
                  {saving && (
                    <span className="spinner-border spinner-border-sm"></span>
                  )}
                  <i className="bi bi-save"></i>
                  {saving ? "Salvando..." : "Salvar alterações"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="mb-3">
      <label className="small fw-semibold mb-1 d-block text-muted">{label}</label>
      {children}
    </div>
  );
}

function EditForm({ form, setForm }) {
  const f = (k) => form?.[k] ?? "";
  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const fields = [
    ["codigo_entidade", "Cód. Entidade"],
    ["nome", "Nome *"],
    ["nome_comercial", "Nome Comercial"],
    ["tipo", "Tipo"],
    ["morada", "Morada"],
    ["codigo_postal", "Código Postal"],
    ["cidade", "Cidade"],
    ["distrito", "Distrito"],
    ["pais", "País"],
    ["contribuinte", "Contribuinte"],
    ["regiao", "Região"],
    ["pais_emissor", "País Emissor"],
  ];
  const numbers = [
    ["limite_credito", "Limite de crédito"],
    ["valor", "Valor"],
    ["limite_dias_credito", "Limite de dias de crédito"],
    ["saldo", "Saldo"],
    ["desconto", "Desconto"],
    ["comissao", "Comissão"],
    ["alerta_credito", "Alerta de crédito"],
    ["taxa_servico", "Taxa de serviço"],
    ["taxa_retencao", "Taxa de retenção"],
    ["dias_cartao", "Dias do cartão"],
  ];
  const dates = [
    ["ultima_compra", "Última compra"],
    ["aniversario", "Aniversário"],
    ["data_expiracao_cartao", "Expiração do cartão"],
  ];
  const texts = [
    ["retencao_fonte", "Retenção na fonte"],
    ["tipo_sujeito", "Tipo de sujeito"],
    ["mensagem_alerta", "Mensagem de alerta"],
    ["vendas_canceladas", "Vendas Canceladas"],
    ["modo_pagamento", "Modo de pagamento padrão"],
    ["sexo", "Sexo"],
    ["cartao_cliente", "Nº cartão cliente"],
    ["regime_caixa", "Regime de caixa"],
    ["grupo_entidade", "Grupo de Entidade"],
    ["excluir_extracto", "Excluir envio extracto"],
  ];

  return (
    <div>
      <div className="row">
        <div className="col-12 col-lg-8">
          <div className="card p-3 mb-3 border">
            <div className="small fw-semibold mb-2 text-uppercase" style={{ letterSpacing: "0.05em", color: "#4f46e5" }}>
              Dados Principais
            </div>
            <div className="row">
              {fields.map(([k, label]) => (
                <div key={k} className="col-6">
                  <Field label={label}>
                    <input
                      className="form-control form-control-sm"
                      value={f(k)}
                      onChange={(e) => set(k, e.target.value)}
                    />
                  </Field>
                </div>
              ))}
            </div>
          </div>
          <div className="card p-3 mb-3 border">
            <div className="small fw-semibold mb-2 text-uppercase" style={{ letterSpacing: "0.05em", color: "#059669" }}>
              Valores Numéricos
            </div>
            <div className="row">
              {numbers.map(([k, label]) => (
                <div key={k} className="col-4">
                  <Field label={label}>
                    <input
                      type="number"
                      step="any"
                      className="form-control form-control-sm"
                      value={f(k)}
                      onChange={(e) => set(k, e.target.value)}
                    />
                  </Field>
                </div>
              ))}
            </div>
          </div>
          <div className="card p-3 border">
            <div className="small fw-semibold mb-2 text-uppercase" style={{ letterSpacing: "0.05em", color: "#d97706" }}>
              Complementares
            </div>
            <div className="row">
              {dates.map(([k, label]) => (
                <div key={k} className="col-4">
                  <Field label={label}>
                    <input
                      className="form-control form-control-sm"
                      value={f(k)}
                      onChange={(e) => set(k, e.target.value)}
                    />
                  </Field>
                </div>
              ))}
              {texts.map(([k, label]) => (
                <div key={k} className="col-4">
                  <Field label={label}>
                    <input
                      className="form-control form-control-sm"
                      value={f(k)}
                      onChange={(e) => set(k, e.target.value)}
                    />
                  </Field>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-4">
          <div className="card p-3 border sticky-top">
            <div className="small fw-semibold mb-2 text-uppercase" style={{ letterSpacing: "0.05em", color: "#be185d" }}>
              Estado
            </div>
            <Field label="Inativo">
              <select
                className="form-select form-select-sm"
                value={String(f("inativo") || "")}
                onChange={(e) => set("inativo", e.target.value)}
              >
                <option value="">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </Field>
            <div className="rounded-3 p-3" style={{ background: "#f9fafb" }}>
              <div className="small text-muted mb-1">Criado com ID</div>
              <div className="fw-bold fs-5">#{form.id}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Exportar() {
  const [search, setSearch] = useState("");
  const [inativos, setInativos] = useState("todos");
  const [stats, setStats] = useState({ total: 0 });

  useEffect(() => {
    api.getStats().then(setStats).catch(() => { });
  }, []);

  return (
    <div className="p-4">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">
          <i className="bi bi-file-earmark-spreadsheet-fill me-2" style={{ color: "#4f46e5" }}></i>
          Exportar Lista Unificada
        </h3>
        <p className="text-muted mb-0">
          Gere uma planilha Excel com todos os contatos consolidados, pronta para uso.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <div className="card p-4 h-100">
            <h5 className="fw-semibold mb-3">
              <i className="bi bi-sliders me-2"></i>Opções de exportação
            </h5>
            <div className="mb-3">
              <label className="small fw-semibold mb-1 d-block">Filtrar por texto</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  className="form-control"
                  placeholder="Nome, contribuinte, código..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="small fw-semibold mb-1 d-block">Situação</label>
              <select
                className="form-select"
                value={inativos}
                onChange={(e) => setInativos(e.target.value)}
              >
                <option value="todos">Todos os contatos</option>
                <option value="ativos">Somente contatos ativos</option>
                <option value="inativos">Somente contatos inativos</option>
              </select>
            </div>

            <button
              className="btn btn-primary btn-lg w-100 d-flex align-items-center justify-content-center gap-2"
              onClick={() => api.downloadExcel({ search, inativos })}
              disabled={stats.total === 0}
            >
              <i className="bi bi-download fs-4"></i>
              {stats.total === 0 ? "Sem contatos para exportar" : "Baixar Planilha Unificada (.xlsx)"}
            </button>

            {stats.total === 0 && (
              <div className="alert alert-warning mt-3 mb-0 small">
                <i className="bi bi-info-circle me-2"></i>
                Nenhum contato foi importado ainda. Vá em "Importar Planilha" para começar.
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card p-4 h-100">
            <h5 className="fw-semibold mb-3">
              <i className="bi bi-list-check me-2" style={{ color: "#10b981" }}></i>
              O que será incluído
            </h5>
            <ul className="list-unstyled small">
              {[
                "Cód. Entidade, Nome, Nome Comercial, Tipo",
                "Morada, Código Postal, Cidade, Distrito, País",
                "Contribuinte, Região, País Emissor",
                "Limites de crédito, saldos, descontos e comissões",
                "Datas (última compra, aniversário, expiração)",
                "Pagamento, cartão, retenção e impostos",
                "Status (ativo/inativo), grupo, exclusão extracto",
              ].map((t, i) => (
                <li key={i} className="mb-2 d-flex align-items-start gap-2">
                  <i className="bi bi-check-circle-fill text-success mt-1"></i>
                  <span style={{ color: "#4b5563" }}>{t}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 p-3 rounded-3" style={{ background: "#eef2ff" }}>
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="small" style={{ color: "#4338ca" }}>Total no banco</span>
                <span className="fw-bold" style={{ color: "#4338ca", fontSize: 22 }}>
                  {stats.total || 0}
                </span>
              </div>
              <div className="progress" style={{ height: 8, borderRadius: 8 }}>
                <div
                  className="progress-bar"
                  style={{
                    width: Math.min(100, ((stats.total || 0) / 10000) * 100) + "%",
                    background: "linear-gradient(90deg,#4f46e5,#ec4899)",
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [view, setView] = useState(VIEW.DASH);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);

  const title = useMemo(() => {
    switch (view) {
      case VIEW.DASH:
        return "Dashboard";
      case VIEW.IMPORT:
        return "Importar Planilha";
      case VIEW.CONTATOS:
        return "Lista de Contatos";
      case VIEW.EXPORT:
        return "Exportar Unificado";
      default:
        return "";
    }
  }, [view]);

  return (
    <div className="d-flex" style={{ height: "100vh", width: "100vw", overflow: "hidden" }}>
      <Sidebar view={view} setView={setView} />
      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        <header
          className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom"
          style={{ background: "#fff" }}
        >
          <div className="d-flex align-items-center gap-3">
            <h4 className="mb-0 fw-bold" style={{ color: "#111827" }}>
              {title}
            </h4>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="badge badge-soft-success d-flex align-items-center gap-2">
              <span
                className="rounded-circle bg-success"
                style={{ width: 8, height: 8 }}
              ></span>
              Conectado à API
            </span>
            <span className="small text-muted">{new Date().toLocaleDateString("pt-BR")}</span>
          </div>
        </header>
        <main className="flex-grow-1 overflow-auto">
          {view === VIEW.DASH && <Dashboard refresh={refreshKey} />}
          {view === VIEW.IMPORT && <Importar onImported={refresh} />}
          {view === VIEW.CONTATOS && (
            <Contatos refresh={refreshKey} onRefresh={refresh} />
          )}
          {view === VIEW.EXPORT && <Exportar />}
        </main>
      </div>
    </div>
  );
}

export default App;
