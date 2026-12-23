# AgroVoz

![Un agricultor consulta su teléfono entre los cultivos del sur de Chile.](docs/media/portada.webp)

**¿A cuánto está la papa en Santiago?** AgroVoz permite a pequeños agricultores chilenos consultar
precios de ODEPA y pronósticos de Open-Meteo sin instalar otra aplicación.

[Probar la demo por texto](https://landing-three-orpin-53.vercel.app/#demo) · [Ver la arquitectura](docs/ARCHITECTURE.md)

La demo pública usa una API liviana en Vercel. El servicio completo recibe mensajes y audios por
WhatsApp, responde por voz y avisa de cambios de precio, heladas o lluvias extremas.

> El piloto Crea INACAP terminó. Su infraestructura de voz ya no está en línea. Para ejecutar
> Whisper, Qwen y Piper hay que levantar el servicio completo. El cambio de despliegue y sus
> límites están documentados en la decisión 34 de arquitectura.

## El ecosistema y los datos

Los datos de ODEPA, Open-Meteo, INIA, INDAP, CIREN e INE llegan en formatos y fechas diferentes.
AgroVoz conserva la procedencia de cada dato para poder explicar de dónde viene y cuándo se actualizó.

- **Catálogo de procedencia:** institución, URL, cobertura, modo (`live`,
  `snapshot` o `database`), fecha de verificación y revisión.
- **Dataset integrado operativo:** hechos públicos normalizados en SQLite,
  separados de teléfonos, audio, historial, parcelas y gastos.
- **Frescura fail-closed:** un snapshot vencido o una fuente todavía no
  conectada no se presenta como dato actual; AgroVoz lo declara.
- **Consulta conversacional:** el RAG local busca INIA/INDAP/directorio y los
  servicios estructurados mantienen prioridad para ODEPA y clima.
- **Orientación agronómica segura:** la IA puede responder síntomas y
  calendarios cubiertos por el corpus INIA versionado; cada respuesta conserva
  fuente, fecha y el límite de que no es un diagnóstico personalizado. Si no
  existe una regla vigente, no improvisa.

La versión actual conecta ODEPA, Open-Meteo, el corpus verificado INIA, la Red
Agrometeorológica INIA, programas INDAP, directorios agrícolas, un verificador
del servicio IDE Minagri de CIREN y el catálogo oficial de archivos del Censo
Agropecuario del INE. El Pulso Agroclimático y CampoClick siguen catalogados
explícitamente como fuentes no conectadas porque no se encontró un contrato de
descarga reproducible/autorizado para ingerirlos sin inventar datos. Los
verificadores remotos solo corren en el sync admin autenticado; no se consulta
internet por cada pregunta ni se descargan bases masivas al arrancar. No se
implementa un marketplace ni se entrena un modelo nuevo con un dataset
gigante: primero se protege la vigencia, la fuente y la utilidad del dato.

## Stack

- **Backend:** Python 3.12+ / FastAPI / SQLAlchemy / SQLite
- **Voz:** Whisper (transcripción) + Qwen2.5-3B (LLM) + Piper TTS (síntesis)
- **Frontend:** Astro 7.x + Tailwind CSS 4.x (landing)
- **Admin:** Jinja2 + HTMX (dashboard server-side)
- **Deploy público:** Vercel Hobby (landing Astro + API slim)
- **Desarrollo local:** Docker Compose (pipeline completo, Open-WA y modelos locales)
- **Visión local:** ONNX Runtime CPU, modelo PlantVillage acotado y reglas INIA fail-closed
- **CI/CD:** GitHub Actions (tests, lint, CodeQL, Docker smoke)

Deploy público: landing y API se configuran como proyectos Vercel separados (`landing/` y `backend/`).
La URL depende del proyecto Vercel activo y no se inventa en esta documentación.

## Requisitos

- Docker + Docker Compose
- uv (Python)
- bun (Astro landing)

## Levantar en desarrollo

```bash
git clone https://github.com/sebitabravo/AgroVoz.git
cd AgroVoz

# Setup inicial
make setup-dev
cp .env.example .env   # editar con tus claves

# Backend
make dev-backend        # http://localhost:8000

# Landing
make dev-frontend       # http://localhost:4321

# Todo con Docker
make up
```

## Estructura

```
AgroVoz/
├── AGENTS.md              ← Source of truth para IAs
├── Makefile               ← Comandos de desarrollo
├── backend/               ← FastAPI + servicios
├── landing/               ← Astro static site
├── docs/                  ← Arquitectura, negocio, legal
├── skills/                ← Guías de trabajo
└── scripts/               ← Utilidades
```

## Documentación

Índice completo en [`docs/README.md`](docs/README.md). Lo principal:

- `AGENTS.md` — instrucciones completas del proyecto (source of truth)
- `docs/ARCHITECTURE.md` — arquitectura, DB schema, decisiones técnicas
- `docs/DEV-GUIDE.md` — guía de desarrollo y setup local
- `docs/negocio/` — plan de negocio segmentado en 11 partes
- `docs/pmbok/` — documentación de gestión de proyecto para INACAP
- `docs/legal/` — política de privacidad y aviso de responsabilidad
- `docs/historico/` — la postulación al Crea tal como se envió, congelada
- `skills/` — cómo se trabaja acá (issues, branches, commits, tests, docs)
- `SECURITY.md` — modelo de seguridad y cómo reportar vulnerabilidades

## Licencia

GNU AGPL-3.0 — código abierto con copyleft fuerte.

- Podí usar, modificar y redistribuir el código libremente.
- Si lo usás como servicio en red (SaaS), estás obligado a publicar tus cambios.
- Los copyright holders originales pueden ofrecer licencias comerciales adicionales.

Ver `LICENSE` para el texto legal completo.

---

Nacido como proyecto estudiantil para el Desafío Crea INACAP 2026 (INACAP Temuco, Ingeniería en Informática), que no continuó. Hoy es un proyecto de portfolio mantenido por una sola persona, con una demo pública gratuita funcional y sin piloto de campo en curso.
