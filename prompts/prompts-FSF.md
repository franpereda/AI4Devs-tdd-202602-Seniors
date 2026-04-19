# Historial de Prompts — Tests Unitarios de Inserción de Candidatos

**Modelo utilizado:** GitHub Copilot (Claude Sonnet 4.6)  
**Fecha:** 19 de abril de 2026  
**Archivo de tests generado:** `backend/src/tests/tests-FSF.test.ts`

---

## Prompt 1 — Análisis y diseño de los tests (sin escribir código)

**Usuario:**

> Eres un experto en testing javascript. Tras analizar la estructura del proyecto quiero que me indiques primero (sin escribir) los tests unitarios en Jest para la funcionalidad de insertar candidatos en base de datos. Esta funcionalidad se divide en 2 familias principales de tests
>
> 1) Recepción de los datos
> 2) Guardado en la BBDD
>
> Tendrás que aplicar buenas prácticas en la medida de lo posible (aquí tienes documentación al respecto como referencia: https://training.lidr.co/posts/ai4devs-202602-seniors-%F0%9F%93%84-buenas-practicas-de-testing-%F0%9F%94%B4-9-min)
>
> Al tratarse de tests unitarios los datos de la base de datos es mejor mockearlos para no alterar físicamente la BBDD.

**Modelo:**

Tras analizar el código (archivos `candidateService.ts`, `validator.ts`, `Candidate.ts`, `Education.ts`, `WorkExperience.ts`, `candidateController.ts`), el modelo elaboró el siguiente plan completo:

---

### Unidades bajo test
- `validateCandidateData` en `backend/src/application/validator.ts`
- `addCandidate` en `backend/src/application/services/candidateService.ts`

**Estrategia de mocking:** Los modelos `Candidate`, `Education`, `WorkExperience` y `Resume` se mockearán con `jest.mock()` para interceptar llamadas a `.save()` sin tocar Prisma/BBDD.

---

### Familia 1 — Recepción de datos (validación)

Tests sobre `validateCandidateData` directamente. Tests pequeños, un assert por test, nombres descriptivos tipo `should throw when...`.

#### 1.1 Campos obligatorios del candidato

| # | Test | Resultado esperado |
|---|------|--------------------|
| 1 | `firstName` ausente | lanza `'Invalid name'` |
| 2 | `firstName` de 1 carácter | lanza `'Invalid name'` |
| 3 | `firstName` de 101 caracteres | lanza `'Invalid name'` |
| 4 | `firstName` con dígitos/caracteres especiales (`"J0hn"`) | lanza `'Invalid name'` |
| 5 | `firstName` con tildes/ñ (`"José"`) | no lanza error |
| 6 | `lastName` ausente | lanza `'Invalid name'` |
| 7 | `email` ausente | lanza `'Invalid email'` |
| 8 | `email` sin dominio (`"user@"`) | lanza `'Invalid email'` |
| 9 | `email` válido | no lanza error |

#### 1.2 Campos opcionales del candidato

| # | Test | Resultado esperado |
|---|------|--------------------|
| 10 | `phone` que empieza por dígito no permitido (`"5123456789"`) | lanza `'Invalid phone'` |
| 11 | `phone` válido (`"612345678"`) | no lanza error |
| 12 | `phone` ausente | no lanza error |
| 13 | `address` de 101 caracteres | lanza `'Invalid address'` |
| 14 | `address` ausente | no lanza error |

#### 1.3 Validación de educaciones

| # | Test | Resultado esperado |
|---|------|--------------------|
| 15 | `institution` ausente | lanza `'Invalid institution'` |
| 16 | `institution` de 101 caracteres | lanza `'Invalid institution'` |
| 17 | `title` ausente | lanza `'Invalid title'` |
| 18 | `startDate` con formato inválido (`"19-04-2024"`) | lanza `'Invalid date'` |
| 19 | `endDate` presente pero con formato inválido | lanza `'Invalid end date'` |
| 20 | `endDate` ausente | no lanza error |
| 21 | `educations` ausente en el candidato | no lanza error |

#### 1.4 Validación de experiencias laborales

| # | Test | Resultado esperado |
|---|------|--------------------|
| 22 | `company` ausente | lanza `'Invalid company'` |
| 23 | `position` ausente | lanza `'Invalid position'` |
| 24 | `description` de 201 caracteres | lanza `'Invalid description'` |
| 25 | `startDate` con formato inválido | lanza `'Invalid date'` |
| 26 | `workExperiences` ausente en el candidato | no lanza error |

#### 1.5 Validación del CV

| # | Test | Resultado esperado |
|---|------|--------------------|
| 27 | `cv` sin `filePath` | lanza `'Invalid CV data'` |
| 28 | `cv` sin `fileType` | lanza `'Invalid CV data'` |
| 29 | `cv` no es un objeto (string) | lanza `'Invalid CV data'` |
| 30 | `cv` ausente o `{}` vacío | no lanza error |

#### 1.6 Modo edición (bypass de validación)

| # | Test | Resultado esperado |
|---|------|--------------------|
| 31 | Datos con `id` presente, sin `firstName` ni `email` | no lanza error (se salta validación) |

---

### Familia 2 — Guardado en BBDD

Tests sobre `addCandidate`. Todos los modelos mockeados. Se verifican las interacciones (qué se llama, con qué argumentos, en qué orden).

#### 2.1 Guardado del candidato base

| # | Test | Lo que se verifica |
|---|------|--------------------|
| 32 | Candidato mínimo válido | `Candidate.save()` se llama una vez |
| 33 | Candidato válido | `addCandidate` devuelve el objeto retornado por `.save()` |
| 34 | El constructor de `Candidate` recibe exactamente los datos del input | assert sobre `new Candidate(data)` |

#### 2.2 Guardado de educaciones

| # | Test | Lo que se verifica |
|---|------|--------------------|
| 35 | Con 2 educaciones | `Education.save()` se llama 2 veces |
| 36 | El `candidateId` asignado a cada educación es el id del candidato guardado | assert sobre `educationModel.candidateId` |
| 37 | Sin `educations` en el payload | `Education.save()` no se llama nunca |

#### 2.3 Guardado de experiencias laborales

| # | Test | Lo que se verifica |
|---|------|--------------------|
| 38 | Con 1 experiencia | `WorkExperience.save()` se llama 1 vez con `candidateId` correcto |
| 39 | Sin `workExperiences` en el payload | `WorkExperience.save()` no se llama nunca |

#### 2.4 Guardado del CV

| # | Test | Lo que se verifica |
|---|------|--------------------|
| 40 | Con `cv` válido y no vacío | `Resume.save()` se llama 1 vez con `candidateId` correcto |
| 41 | Con `cv: {}` (objeto vacío) | `Resume.save()` no se llama |
| 42 | Sin `cv` en el payload | `Resume.save()` no se llama |

#### 2.5 Manejo de errores de BBDD

| # | Test | Resultado esperado |
|---|------|--------------------|
| 43 | `candidate.save()` lanza error con `code: 'P2002'` | `addCandidate` lanza `'The email already exists in the database'` |
| 44 | `candidate.save()` lanza un error genérico | el error original se relanza tal cual |
| 45 | `validateCandidateData` lanza error | `candidate.save()` no se llega a llamar |

---

### Buenas prácticas aplicadas al diseño

- **Un assert por test** (cuando es posible) para diagnóstico preciso al fallar
- **Nomenclatura AAA**: cada test tiene secciones Arrange / Act / Assert claras
- **Nombres descriptivos**: `should throw 'Invalid email' when email has no domain`
- **Datos de prueba aislados**: cada test construye su propio payload (sin estado compartido mutable)
- **No tocar BBDD real**: todos los `.save()` de Prisma mockeados con `jest.fn().mockResolvedValue(...)`
- **Tests negativos y positivos**: se cubre tanto el camino feliz como los casos de error
- **Mocking mínimo**: sólo se mockea lo necesario (los modelos), no la función que se está testeando

---

## Prompt 2 — Confirmación para escribir los tests

**Usuario:**

> si

**Modelo:**

Procedió a leer los archivos `package.json` (raíz y backend) para verificar las versiones de Jest y la configuración, y a continuación creó el archivo de tests.

---

## Prompt 3 — Especificación de la ruta del archivo

**Usuario:**

> perdona...el archivo donde quiero que vayan los tests que escribas es: backend/src/tests/tests-FSF.test.ts

**Modelo:**

Creó el archivo `backend/src/tests/tests-FSF.test.ts` con los 46 tests distribuidos en las dos familias definidas en el plan.

**Estructura del archivo generado:**

```
backend/src/tests/tests-FSF.test.ts
├── Mocks (Candidate, Education, WorkExperience, Resume)
├── Helper: validCandidateData()
├── Family 1 — Data reception (validation)  [32 tests]
│   ├── 1.1 Required candidate fields        [9 tests]
│   ├── 1.2 Optional candidate fields        [5 tests]
│   ├── 1.3 Education validation             [7 tests]
│   ├── 1.4 Work experience validation       [5 tests]
│   ├── 1.5 CV validation                    [5 tests]
│   └── 1.6 Edit mode (id present)           [1 test]
└── Family 2 — Database saving              [14 tests]
    ├── 2.1 Base candidate saving            [3 tests]
    ├── 2.2 Education saving                 [3 tests]
    ├── 2.3 Work experience saving           [2 tests]
    ├── 2.4 CV saving                        [3 tests]
    └── 2.5 Database error handling          [3 tests]
```

**Resultado de la ejecución:**

```
Test Suites: 1 passed, 1 total
Tests:       46 passed, 46 total
Snapshots:   0 total
Time:        1.99 s
```

---

## Prompt 4 — Guardar historial de prompts

**Usuario:**

> ahora quiero que me guardes en el archivo prompts/prompts-FSF.md en formato markdown el historial de prompts que han sido necesarios para la realización de estos tests, así como las respuestas del modelo

**Modelo:**

Creó el presente archivo `prompts/prompts-FSF.md` con el historial completo de la conversación.
