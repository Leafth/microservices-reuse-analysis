# Fluxo de análise e validação manual do Joystream

Revisão estática dos resultados em [candidates.json](candidates.json), conforme o [README](../../README.md). As 54 decisões por componente estão em [manual_review.csv](manual_review.csv); as contagens estruturadas estão em [flow_analysis.json](../flow_analysis.json). A revisão foi concluída em 08/12/2026.

| Etapa | Resultado |
| --- | --- |
| 1. Extração | 3 serviços (`storage-node`, `query-node`, `distributor-node`); 112 declarações em `dependencies` e 66 em `devDependencies`; 124 nomes distintos. |
| 2. Dependências comuns | 53 nomes declarados por pelo menos dois serviços. |
| 3. Referências | 202 ocorrências dos candidatos exportados em 103 arquivos; 26 candidatos com referência e 28 sem referência estática detectada. |
| 4. Pacotes internos | 23 manifestos válidos e 21 nomes distintos; 3 candidatos internos com referência em pelo menos dois serviços. |
| 5. Exportação | 54 candidatos: 51 `unverified` e 3 `internal_candidate`. Dois candidatos internos também estavam entre os 53 nomes compartilhados; a consolidação gerou 54 linhas. |

Foram **24 confirmados** e **30 inconclusivos**. O critério geral foi referência em pelo menos dois serviços que também declaram o pacote no manifesto configurado. A exceção explicitamente verificada é [`@joystream/opentelemetry`](../../projects/joystream/opentelemetry/package.json): os manifestos de [`storage-node`](../../projects/joystream/storage-node/package.json) e [`distributor-node`](../../projects/joystream/distributor-node/package.json) o declaram e seus scripts `start:with-instrumentation` executam `node --require @joystream/opentelemetry`. Esse uso depende de escolher esses scripts e não aparece na busca de importações. O CSV o classifica como pacote interno, apesar da origem preliminar `unverified`.

Os pacotes locais [`@joystream/metadata-protobuf`](../../projects/joystream/metadata-protobuf/package.json) e [`@joystream/types`](../../projects/joystream/types/package.json) são importados por `storage-node` e `distributor-node`, que os declaram. Há referências adicionais em `query-node/mappings`, mas o manifesto **raiz** de `query-node` não os declara; elas não aumentaram a contagem de serviços confirmados. O [`@joystream/prettier-config`](../../projects/joystream/devops/prettier-config/package.json) aparece em dois scripts geradores e em `.prettierrc.js` de `query-node/mappings`, mas nenhum dos três manifestos de serviço configurados o declara. Seu uso é de configuração/build, e sua resolução local ficou inconclusiva.

Parte dos 30 inconclusivos são ferramentas, tipos ou bibliotecas declaradas em comum sem importação estática detectada. Isso não prova ausência de uso: comandos de CLI, configuração e referências em pacotes aninhados podem escapar do detector. O `query-node` raiz é um orquestrador com pacotes internos; a análise do manifesto raiz não equivale à análise independente desses pacotes. Não foram instaladas dependências nem iniciados serviços. Os [CSV](candidates.csv) e [JSON](candidates.json) da coleta foram preservados.
