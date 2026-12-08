# Fluxo de análise e validação manual do FluidFramework

Revisão estática dos resultados em [candidates.json](candidates.json), conforme o [README](../../README.md). As 26 decisões por componente estão em [manual_review.csv](manual_review.csv); as contagens estruturadas estão em [flow_analysis.json](../flow_analysis.json). A revisão foi concluída em 08/12/2026.

| Etapa | Resultado |
| --- | --- |
| 1. Extração | 3 pacotes de serviço (`routerlicious`, `gitrest`, `historian`); 40 declarações em `dependencies` e 47 em `devDependencies`; 48 nomes distintos. |
| 2. Dependências comuns | 26 nomes declarados por pelo menos dois serviços. |
| 3. Referências | 27 ocorrências dos candidatos exportados em 10 arquivos; 5 candidatos com referência e 21 sem referência estática detectada. |
| 4. Pacotes internos | 251 manifestos válidos e 248 nomes distintos; 2 candidatos internos com referência em pelo menos dois serviços. |
| 5. Exportação | 26 candidatos: 24 `unverified` e 2 `internal_candidate`. Os dois internos já estavam entre os 26 nomes compartilhados, então foram consolidados. |

Foram **3 confirmados** e **23 inconclusivos**. [`@fluidframework/server-services-shared`](../../projects/fluidframework/server/routerlicious/packages/services-shared/package.json) e [`@fluidframework/server-services-utils`](../../projects/fluidframework/server/routerlicious/packages/services-utils/package.json) têm declaração direta e importações em `routerlicious`, `gitrest` e `historian`, por exemplo nos pontos de entrada [`routerlicious`](../../projects/fluidframework/server/routerlicious/packages/routerlicious/src/alfred/www.ts), [`gitrest`](../../projects/fluidframework/server/gitrest/packages/gitrest/src/www.ts) e [`historian`](../../projects/fluidframework/server/historian/packages/historian/src/www.ts). `winston` também aparece nos três serviços.

`express` está declarado nos três manifestos, mas a coleta não encontrou referência nos três diretórios de pacote selecionados. `ioredis` tem referência apenas em `routerlicious` e `nconf` também; as demais declarações não bastam para confirmar uso compartilhado pelo critério adotado. Ferramentas como `eslint` e `typescript` podem ser usadas em scripts de build sem importação no código-fonte, razão pela qual a ausência de referência estática é tratada como **inconclusiva**.

O pacote `routerlicious` reúne vários processos de servidor no mesmo diretório; aqui ele conta como **um** serviço, seguindo a configuração do exportador. A análise não cobre separadamente os demais pacotes de servidor do monorepo nem comprova a resolução das versões ou a execução dos processos. Não foram instaladas dependências nem iniciados serviços. Os [CSV](candidates.csv) e [JSON](candidates.json) da coleta foram preservados.
