# Reuso em Arquiteturas de Microsserviços

Pacote de replicação do artigo **Reuso em Arquiteturas de Microsserviços: Uma Caracterização de Componentes Compartilhados em Projetos Open Source**, desenvolvido na Universidade Federal do Ceará (UFC).

## Objetivo

Caracterizar o compartilhamento de componentes entre microsserviços em projetos open source, considerando suas finalidades, formas de organização, mecanismos de reutilização e padrões recorrentes de compartilhamento.

## Questões de pesquisa

- **RQ1:** Quais tipos de componentes são compartilhados entre microsserviços em projetos open source?
- **RQ2:** Como esses componentes são estruturados e reutilizados entre os microsserviços?
- **RQ3:** Quais padrões recorrentes de compartilhamento podem ser identificados nos projetos analisados?

## Projetos analisados

| Projeto        | Microsserviços | Commit analisado |
| -------------- | -------------: | ---------------- |
| Erxes          |             15 | `b7afb882a9`     |
| Novu           |              7 | `ca0e9fe337`     |
| Huly Platform  |             37 | `a1dd19d4f7`     |
| Joystream      |              3 | `3862e7e0e1`     |
| FluidFramework |              3 | `bd9ed94824`     |
| **Total**      |         **65** | —                |

As informações detalhadas dos projetos, incluindo os respectivos repositórios e a delimitação dos microsserviços, estão disponíveis na planilha consolidada.

## Estrutura do repositório

| Caminho                  | Descrição                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| `data/selection/`        | Registros da seleção dos projetos candidatos.                                            |
| `data/characterization/` | Dados consolidados de validação, caracterização e análise das três questões de pesquisa. |
| `projects/exemplo/`      | Projeto utilizado para testar inicialmente os scripts de coleta.                         |
| `scripts/`               | Scripts de identificação, extração e exportação dos componentes candidatos.              |
| `results/`               | Resultados da coleta automatizada e registros intermediários de revisão por projeto.     |
| `tests/`                 | Testes dos mecanismos de identificação de referências.                                   |
| `figures/`               | Figuras utilizadas no artigo.                                                            |
| `presentation/`          | Slides utilizados na apresentação da pesquisa.                                           |

## Procedimento metodológico

A pesquisa foi conduzida em quatro etapas:

1. Seleção dos projetos segundo os critérios de inclusão estabelecidos.
2. Coleta automatizada de componentes candidatos e suas referências no código-fonte.
3. Validação e caracterização dos componentes com apoio de modelos de linguagem de larga escala (LLMs) e revisão pelos pesquisadores.
4. Consolidação e análise dos resultados das três questões de pesquisa.

## Execução da coleta automatizada

### Requisitos

- Python 3.
- Código-fonte dos projetos nos respectivos commits analisados.

Os scripts Python de coleta utilizam a biblioteca padrão e não exigem a instalação das dependências dos projetos Node.js.

### Configuração

A configuração está disponível no arquivo `scripts/export_results.py`.

- `PROJECT_NAME`: identifica o projeto e seu diretório de saída.
- `PROJECT_PATH`: indica o caminho para o código-fonte do projeto.
- `SERVICES`: lista os diretórios dos microsserviços considerados na análise.

### Execução

A partir da raiz do repositório, execute:

`python scripts/export_results.py`

Os resultados são exportados nos formatos JSON e CSV para o diretório correspondente em `results/`.

Os scripts também podem ser executados individualmente:

- `python scripts/extract_dependencies.py`
- `python scripts/find_shared_dependencies.py`
- `python scripts/find_references.py`
- `python scripts/find_internal_components.py`

A execução da coleta sobrescreve os arquivos de candidatos existentes no diretório de saída. Recomenda-se preservar os registros originais antes de executar novamente os scripts.

**Os resultados da coleta automatizada representam candidatos a componentes compartilhados, não necessariamente componentes cujo compartilhamento foi confirmado.**

## Dados consolidados

O principal artefato da pesquisa encontra-se em:

`data/characterization/dados-consolidados-pesquisa.xlsx`

A planilha reúne:

- Registros de validação dos componentes candidatos.
- Caracterização dos componentes confirmados.
- Evidências de utilização no código-fonte.
- Identificação dos projetos e microsserviços.
- Critérios de validação, classificação e normalização.
- Consolidações das RQ1, RQ2 e RQ3.
- Matriz de recorrência dos padrões de compartilhamento.
- Visualizações dos resultados.

A aba `Leia-me` apresenta a organização da planilha, enquanto as abas de documentação metodológica descrevem os critérios utilizados na pesquisa.

A planilha consolidada constitui a referência definitiva para os resultados apresentados no artigo. Os arquivos do diretório `results/` correspondem aos registros das etapas anteriores de coleta e revisão.

## Síntese dos resultados

| Indicador                                         | Quantidade |
| ------------------------------------------------- | ---------: |
| Projetos analisados                               |          5 |
| Microsserviços                                    |         65 |
| Candidatos identificados pela coleta automatizada |        318 |
| Candidatos identificados pela busca complementar  |         53 |
| Total de candidatos avaliados                     |        371 |
| Componentes confirmados                           |        279 |
| Candidatos rejeitados                             |         89 |
| Candidatos inconclusivos                          |          3 |
| Componentes contabilizados nas RQs                |        184 |
| Padrões recorrentes identificados                 |         11 |

## Reprodução e conferência dos resultados

A coleta automatizada pode ser executada utilizando os scripts disponibilizados e as versões dos projetos registradas na planilha consolidada.

A conferência das decisões de validação e caracterização pode ser realizada mediante a consulta às evidências, aos critérios metodológicos e ao código-fonte dos projetos analisados.

As etapas de validação e caracterização envolvem interpretação das evidências com apoio de LLMs e revisão pelos pesquisadores. Portanto, a execução isolada dos scripts não reproduz integralmente os resultados finais do estudo.

## Equipe

| Foto                                                                           | Nome                              | Matrícula | GitHub                                                   |
| ------------------------------------------------------------------------------ | --------------------------------- | --------- | -------------------------------------------------------- |
| <img src="https://avatars.githubusercontent.com/u/100172647?v=4" width="50" /> | Antonio Felipe Lima Rodrigues     | 565195    | [@Lipez-x](https://github.com/Lipez-x)                   |
| <img src="https://avatars.githubusercontent.com/u/117535252?v=4" width="50" /> | Carlos Eduardo Alves de Almeida   | 568109    | [@EduardoAlmeida10](https://github.com/EduardoAlmeida10) |
| <img src="https://avatars.githubusercontent.com/u/99351206?v=4" width="50" />  | Francisco Henrique Nunes da Silva | 566487    | [@fco-henrique](https://github.com/fco-henrique)         |
| <img src="https://avatars.githubusercontent.com/u/179061047?v=4" width="50" /> | Lizandra Mara de Souza Pinheiro   | 566175    | [@lizandrapinheiro](https://github.com/lizandrapinheiro) |
| <img src="https://avatars.githubusercontent.com/u/95323145?v=4" width="50" />  | Tobias Alves Couras               | 565022    | [@TobiasTac](https://github.com/TobiasTac)               |

### Orientador

**Prof. Me. Francisco Victor da Silva Pinheiro**

[Currículo Lattes](https://lattes.cnpq.br/3822537365616539) |
[Perfil institucional](https://www.quixada.ufc.br/docente/francisco-victor-da-silva-pinheiro/)

Universidade Federal do Ceará — Campus Quixadá.
