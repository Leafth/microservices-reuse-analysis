// Rebuild the review artifacts for the two newly collected projects from the
// frozen candidate exports and the checked-out source manifests.
const fs = require('fs');
const path = require('path');

const projects = {
  joystream: ['storage-node', 'query-node', 'distributor-node'],
  fluidframework: [
    'server/routerlicious/packages/routerlicious',
    'server/gitrest/packages/gitrest',
    'server/historian/packages/historian',
  ],
};
const ignored = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '.next']);
const fields = ['Projeto', 'Componente', 'Origem preliminar', 'Origem validada', 'Localização',
  'Serviços declarantes', 'Serviços com referências', 'Qtd. serviços declarantes',
  'Qtd. serviços com referências', 'Serviços confirmados', 'Qtd. serviços confirmados',
  'Evidências', 'Situação da coleta', 'Status da validação', 'Tipo do componente',
  'Organização', 'Mecanismo de reutilização', 'Responsável pela análise',
  'Responsável pela revisão', 'Observações do revisor'];
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const rel = f => f.replaceAll('\\', '/');
const csv = s => `"${String(s ?? '').replaceAll('"', '""')}"`;

function walkPackages(dir, output, locations) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && !ignored.has(entry.name)) walkPackages(path.join(dir, entry.name), output, locations);
    else if (entry.isFile() && entry.name === 'package.json') {
      try { const data = readJson(path.join(dir, entry.name)); if (typeof data.name === 'string' && data.name) {
        output.push(data.name);
        if (!locations.has(data.name)) locations.set(data.name, rel(dir));
      } }
      catch { /* malformed manifest: same exclusion as the collector */ }
    }
  }
}

function review(project, dirs) {
  const root = `projects/${project}`;
  const candidates = readJson(`results/${project}/candidates.json`);
  const manifests = dirs.map(dir => ({
    service: path.basename(dir),
    file: `${root}/${dir}/package.json`,
    data: readJson(`${root}/${dir}/package.json`),
  }));
  const packageNames = [];
  const localPaths = new Map();
  walkPackages(root, packageNames, localPaths);
  const local = new Set(packageNames);
  const declared = new Map();
  let production = 0, development = 0;
  for (const m of manifests) {
    production += Object.keys(m.data.dependencies || {}).length;
    development += Object.keys(m.data.devDependencies || {}).length;
    for (const kind of ['dependencies', 'devDependencies']) {
      for (const name of Object.keys(m.data[kind] || {})) {
        if (!declared.has(name)) declared.set(name, new Set());
        declared.get(name).add(m.service);
      }
    }
  }
  const shared = [...declared].filter(([, services]) => services.size >= 2).map(([name]) => name);
  const internal = candidates.filter(c => c.origin === 'internal_candidate');
  const overlap = internal.filter(c => shared.includes(c.component)).length;
  const refs = candidates.flatMap(c => c.references || []);
  const flow = {
    service_count: manifests.length,
    service_manifests: manifests.map(m => m.file),
    production_declarations: production,
    development_declarations: development,
    all_declarations: production + development,
    distinct_declared_names: declared.size,
    shared_declared_names: shared.length,
    valid_internal_manifests: packageNames.length,
    distinct_internal_names: local.size,
    internal_candidates: internal.length,
    shared_internal_overlap: overlap,
    external_preliminary_candidates: candidates.length - internal.length,
    total_candidates: candidates.length,
    reference_occurrences_in_export: refs.length,
    files_with_references: new Set(refs.map(r => r.file)).size,
    candidates_with_references: candidates.filter(c => c.references?.length).length,
    candidates_without_references: candidates.filter(c => !c.references?.length).length,
    shared_names_missing_from_export: shared.filter(name => !candidates.some(c => c.component === name)),
  };

  const records = candidates.map(c => {
    const directlyDeclared = manifests.filter(m => ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']
      .some(kind => m.data[kind]?.[c.component])).map(m => m.service);
    const referenced = [...new Set((c.references || []).map(r => r.service))];
    const matched = referenced.filter(s => directlyDeclared.includes(s));
    let confirmed = matched;
    let status = confirmed.length >= 2 ? 'confirmado' : 'inconclusivo';
    let note = status === 'confirmado'
      ? `Manifestos e referências conferidos em ${confirmed.length} serviços declarantes.`
      : referenced.length === 0
        ? 'Declaração compartilhada, sem referência estática detectada nos serviços configurados; uso entre serviços não demonstrado.'
        : `Referência em ${referenced.length} serviço(s), mas somente ${confirmed.length} com declaração direta no manifesto configurado; reuso não confirmado pelo critério adotado.`;
    let mechanism = status === 'confirmado' ? 'dependência de pacote e referência no código' : 'declaração compartilhada; uso múltiplo não demonstrado';
    if (c.component === '@joystream/opentelemetry') {
      confirmed = ['storage-node', 'distributor-node'];
      status = 'confirmado';
      mechanism = 'dependência local carregada por node --require nos scripts de inicialização';
      note = 'Os dois manifestos declaram o pacote e seus scripts start:with-instrumentation executam node --require @joystream/opentelemetry. Uso condicional à escolha desses scripts; o detector de imports não captura essa forma.';
    }
    if (c.component === '@joystream/prettier-config') {
      note = 'Há require em scripts geradores de storage-node e distributor-node e em .prettierrc.js de query-node/mappings. O pacote local existe, mas nenhum dos três manifestos de serviço configurados declara a dependência; resolução efetiva não verificada.';
      mechanism = 'configuração local referenciada por require; resolução não verificada';
    }
    if (project === 'joystream' && c.origin === 'internal_candidate' && c.component !== '@joystream/prettier-config') {
      note += ' O query-node tem referência em subdiretório, mas seu manifesto raiz não declara o pacote; a confirmação usa storage-node e distributor-node.';
    }
    if (project === 'fluidframework' && c.component === 'express') {
      note = 'Os três manifestos declaram express, mas a coleta não encontrou importação nos três diretórios selecionados. O uso pode estar em pacotes auxiliares fora do recorte; não foi confirmado como reuso destes serviços.';
    }
    if (project === 'fluidframework' && c.component === 'ioredis') {
      note = 'Importação detectada apenas em routerlicious; historian também declara o pacote, sem referência detectada no diretório selecionado.';
    }
    if (project === 'fluidframework' && c.component === 'nconf') {
      note = 'Importação detectada apenas em routerlicious apesar das três declarações nos manifestos selecionados.';
    }
    const isLocal = c.origin === 'internal_candidate' || local.has(c.component);
    const devOnly = manifests.every(m => !m.data.dependencies?.[c.component]);
    const kind = isLocal ? 'pacote interno' : devOnly ? 'ferramenta ou dependência de desenvolvimento' : 'biblioteca de terceiros';
    if (status === 'confirmado' && devOnly && !isLocal) {
      mechanism = 'dependência de desenvolvimento e referência no código';
      note += ' Uso em desenvolvimento; não implica execução em produção.';
    }
    const location = c.location || (isLocal ? localPaths.get(c.component) || '' : '');
    const evidence = c.component === '@joystream/opentelemetry'
      ? 'projects/joystream/storage-node/package.json:177 start:with-instrumentation com node --require @joystream/opentelemetry | projects/joystream/distributor-node/package.json:165 start:with-instrumentation com node --require @joystream/opentelemetry'
      : (c.references || []).map(r => `${r.file}:${r.line} ${r.evidence}`).join(' | ');
    const row = {
      'Projeto': project, 'Componente': c.component, 'Origem preliminar': c.origin,
      'Origem validada': isLocal ? 'interna' : 'externa', 'Localização': location,
      'Serviços declarantes': (c.declared_services || []).join('; '),
      'Serviços com referências': (c.services_with_references || []).join('; '),
      'Qtd. serviços declarantes': c.declared_services_count ?? 0,
      'Qtd. serviços com referências': c.referenced_services_count ?? 0,
      'Serviços confirmados': confirmed.join('; '), 'Qtd. serviços confirmados': confirmed.length,
      'Evidências': evidence,
      'Situação da coleta': c.status, 'Status da validação': status,
      'Tipo do componente': kind, 'Organização': isLocal ? 'equipe do projeto' : 'terceiros',
      'Mecanismo de reutilização': mechanism, 'Responsável pela análise': 'Henrique',
      'Responsável pela revisão': 'Henrique', 'Observações do revisor': note,
    };
    return row;
  });
  const counts = { confirmed: records.filter(r => r['Status da validação'] === 'confirmado').length };
  counts.inconclusive = records.length - counts.confirmed;
  const csvText = '\ufeff' + fields.map(csv).join(',') + '\r\n' + records.map(r => fields.map(f => csv(r[f])).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(`results/${project}/manual_review.csv`, csvText);
  return { flow, counts, records };
}

const all = {};
for (const [name, dirs] of Object.entries(projects)) all[name] = review(name, dirs);
const flow = readJson('results/flow_analysis.json');
for (const name of Object.keys(all)) flow[name] = all[name].flow;
fs.writeFileSync('results/flow_analysis.json', JSON.stringify(flow, null, 2) + '\n');
console.log(JSON.stringify(Object.fromEntries(Object.entries(all).map(([n, v]) => [n, { ...v.counts, flow: v.flow }])), null, 2));
