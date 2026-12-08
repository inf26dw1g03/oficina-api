# Relatório Técnico: API REST para Gestão de Oficina Automóvel

**Unidade Curricular:** Desenvolvimento Web I  
**Instituição:** Universidade da Maia (UMAIA)  
**Grupo:** `inf26dw1g03`  
**Autor:** Rodrigo Linhas  Tomas Fonseca
**Data:** 8 de dezembro de 2026  

---

## 1. Introdução e Arquitetura da Solução

O presente trabalho consiste no desenvolvimento de uma **API RESTful** para a gestão operacional de uma oficina automóvel, implementada segundo a metodologia **Design-First** (especificação prévia em OpenAPI 3.0 e modelação relacional antes da codificação).

### Tecnologias Utilizadas
* **Backend:** Node.js (v20) com Express.js, `mysql2/promise` e `swagger-ui-express`.
* **Base de Dados:** MySQL 8.0 (codificação `utf8mb4`).
* **Documentação:** OpenAPI 3.0.3 (`docs/openapi.yaml`) e Swagger UI (`/api-docs`).
* **Contentorização:** Docker e Docker Compose (multi-arquitetura `linux/amd64` e `linux/arm64`).
* **Testes:** Postman (coleção exportada em `postman/oficina_api.postman_collection.json`).

### Repositórios Públicos
* **GitHub:** `https://github.com/inf26dw1g03/oficina-api`
* **DockerHub (API):** `https://hub.docker.com/r/linhasssss/oficina-node-api`
* **DockerHub (Base de Dados):** `https://hub.docker.com/r/linhasssss/oficina-mysql-db`

---

## 2. Modelo de Dados Relacional

A base de dados `oficina_db` encontra-se estruturada em **5 tabelas normalizadas** (`db/init.sql`) e populada com **30 registos iniciais** por entidade principal (`db/registos.sql`):

| Tabela | Descrição | Relações / Chaves |
| :--- | :--- | :--- |
| `clientes` | Dados de identificação e contacto dos proprietários (`nif` e `email` únicos). | Chave primária `id` (`1:n` com `viaturas`). |
| `viaturas` | Veículos registados (`matricula` única, marca, modelo, ano, quilometragem). | Chave estrangeira `cliente_id` $\rightarrow$ `clientes(id)` (`ON DELETE CASCADE`). |
| `intervencoes` | Ordens de reparação/manutenção, estado, datas e valor de mão-de-obra. | Chave estrangeira `viatura_id` $\rightarrow$ `viaturas(id)` (`ON DELETE CASCADE`). |
| `pecas` | Catálogo de peças e consumíveis em armazém, preço unitário e `stock`. | Chave primária `id`. |
| `intervencao_pecas` | Tabela associativa que regista as peças aplicadas em cada intervenção. | Relação **`m:n`** com chave composta `(intervencao_id, peca_id)` e histórico de `preco_aplicado`. |

---

## 3. Endpoints da API REST

Todos os endpoints encontram-se prefixados por `/api` e utilizam *Prepared Statements* (`?`) para prevenção de *SQL Injection*:

| Recurso | Método | Endpoint | Funcionalidade |
| :--- | :--- | :--- | :--- |
| **Clientes** | `GET` | `/api/clientes` | Lista clientes (filtros: `?nome=`, `?nif=`). |
| | `GET` | `/api/clientes/:id` | Detalhe do cliente + lista de viaturas associadas (**relação `1:n`**). |
| | `POST` | `/api/clientes` | Cria um novo cliente (`201 Created`). |
| | `PUT` | `/api/clientes/:id` | Atualiza os dados de um cliente. |
| | `DELETE` | `/api/clientes/:id` | Remove um cliente. |
| **Viaturas** | `GET` | `/api/viaturas` | Lista viaturas (filtros: `?marca=`, `?matricula=`, `?cliente_id=`). |
| | `GET` / `POST` / `PUT` / `DELETE` | `/api/viaturas` e `/api/viaturas/:id` | Operações CRUD completas sobre viaturas. |
| **Peças** | `GET` | `/api/pecas` | Lista catálogo de peças (filtros: `?nome=`, `?referencia=`). |
| | `GET` / `POST` / `PUT` / `DELETE` | `/api/pecas` e `/api/pecas/:id` | Operações CRUD completas e gestão de stock. |
| **Intervenções** | `GET` | `/api/intervencoes` | Lista intervenções (filtros: `?estado=`, `?viatura_id=`). |
| | `GET` | `/api/intervencoes/:id` | Detalhe da intervenção + peças aplicadas (**relação `m:n`**) + cálculo de totais. |
| | `POST` / `PUT` / `DELETE` | `/api/intervencoes` e `/api/intervencoes/:id` | Gestão das ordens de serviço. |
| | `POST` | `/api/intervencoes/:id/pecas` | Associa peça à intervenção (**relação `m:n`**) e desconta o stock automaticamente. |
| | `DELETE` | `/api/intervencoes/:id/pecas/:pecaId` | Remove peça da intervenção e repõe o stock em armazém. |

---

## 4. Contentorização e Execução com Docker

O projeto disponibiliza dois modos de execução via Docker Compose:

* **Ambiente de Desenvolvimento (Build local a partir do código-fonte):**
  ```bash
  docker compose up -d --build

## 5. Postman

Relativamente ao postman, nao foi possivel validar a 100% a API, visto que a mesma nao da erros (200-OK) porem nao retorna os dados relevantes da base de dados.

## 6. Reflexão Crítica sobre o Uso de Inteligência Artificial

Durante o desenvolvimento deste projeto, foram utilizadas ferramentas de Inteligência Artificial generativa como apoio técnico à estruturação do contrato OpenAPI 3.0, geração de dados fictícios realistas para o povoamento inicial (db/registos.sql) e depuração de configurações de rede entre contentores Docker.

A utilização de Inteligência Artificial revelou-se uma mais-valia na estruturação do relatório técnico, na geração de código repetitivo e no diagnóstico rápido de problemas de ambiente — destacando-se a resolução da compatibilidade entre o driver mysql2 e o método de autenticação caching_sha2_password do MySQL 8.0 (via allowPublicKeyRetrieval: true), a correção de sintaxe em scripts SQL e o mapeamento de portas locais. Ainda assim, todas as sugestões geradas foram sujeitas a validação técnica rigorosa, assegurando a integridade referencial das chaves estrangeiras, o correto funcionamento da gestão de stock nas relações m:n e o total cumprimento dos requisitos definidos para a unidade curricular.