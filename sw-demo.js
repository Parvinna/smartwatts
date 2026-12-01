// Armazenamento exclusivo da demonstração; não acessa a rede nem sessões reais.
const CHAVE = 'smartwatts-demo-data-v1';
export class BancoDemo {
  constructor(storage = localStorage) {
    this.storage = storage;
    this.demo = true;
    this.usuarioId = 'demonstracao-local';
    this.email = 'Apresentação';
    this.dados = { sw_settings: [], sw_locations: [], sw_readings: [] };
    try {
      const salvo = JSON.parse(storage.getItem(CHAVE) || 'null');
      if (salvo && Object.keys(this.dados).every(k => Array.isArray(salvo[k]))) this.dados = salvo;
    } catch {}
  }
  salvar() {
    try { this.storage.setItem(CHAVE, JSON.stringify(this.dados)); } catch {
      // Ainda funciona durante esta apresentação se o navegador bloquear armazenamento.
    }
  }
  async listar(tabela) { return structuredClone(this.dados[tabela]); }
  async inserir(tabela, registro) {
    const row = { ...registro, id: registro.id || crypto.randomUUID(), user_id: this.usuarioId };
    this.dados[tabela].push(row);
    this.salvar();
    return structuredClone(row);
  }
  async inserirVarios(tabela, registros) {
    for (const r of registros) await this.inserir(tabela, r);
  }
  async alterar(tabela, id, registro) {
    const row = this.dados[tabela].find(r => r.id === id);
    if (!row) throw Error('Registro não encontrado.');
    Object.assign(row, registro, { id, user_id: this.usuarioId });
    this.salvar();
    return structuredClone(row);
  }
  async excluir(tabela, id) {
    this.dados[tabela] = this.dados[tabela].filter(r => r.id !== id);
    if (tabela === 'sw_locations') this.dados.sw_readings = this.dados.sw_readings.filter(r => r.location_id !== id);
    this.salvar();
  }
  async salvarTarifa(tariff) {
    this.dados.sw_settings = [{ user_id: this.usuarioId, tariff }];
    this.salvar();
  }
  async sair() {}
}
