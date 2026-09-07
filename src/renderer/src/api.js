const API_BASE = "http://localhost:5000";

export const api = {
  async getStats() {
    const r = await fetch(`${API_BASE}/contatos/estatisticas`);
    if (!r.ok) throw new Error("Erro ao obter estatísticas");
    return r.json();
  },

  async listContatos({ page = 1, limit = 50, search = "", inativos = "todos" } = {}) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      search,
      inativos,
    });
    const r = await fetch(`${API_BASE}/contatos?${params}`);
    if (!r.ok) throw new Error("Erro ao listar contatos");
    return r.json();
  },

  async getContato(id) {
    const r = await fetch(`${API_BASE}/contatos/${id}`);
    if (!r.ok) throw new Error("Erro ao obter contato");
    return r.json();
  },

  async updateContato(id, data) {
    const r = await fetch(`${API_BASE}/contatos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!r.ok) throw new Error("Erro ao atualizar");
    return r.json();
  },

  async deleteContato(id) {
    const r = await fetch(`${API_BASE}/contatos/${id}`, { method: "DELETE" });
    if (!r.ok) throw new Error("Erro ao remover");
    return r.json();
  },

  async deleteAll() {
    const r = await fetch(`${API_BASE}/contatos/limpar`, { method: "DELETE" });
    if (!r.ok) throw new Error("Erro ao limpar");
    return r.json();
  },

  async uploadExcel(file, onProgress) {
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/upload`, true);

    return new Promise((resolve, reject) => {
      xhr.upload.onprogress = (e) => {
        if (onProgress && e.lengthComputable) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      };
      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(data);
          } else {
            reject(new Error(data?.error || "Erro no upload"));
          }
        } catch (err) {
          reject(new Error("Resposta inválida do servidor"));
        }
      };
      xhr.onerror = () => reject(new Error("Erro de rede no upload"));
      xhr.send(formData);
    });
  },

  downloadExcel({ search = "", inativos = "todos" } = {}) {
    const params = new URLSearchParams({ search, inativos });
    const url = `${API_BASE}/contatos/download?${params}`;
    const a = document.createElement("a");
    a.href = url;
    a.download = `contatos_unificados_${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  },
};
