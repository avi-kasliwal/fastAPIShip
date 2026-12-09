# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A small async FastAPI service for CRUD on shipments, backed by PostgreSQL through SQLModel and SQLAlchemy's async engine (asyncpg). Python 3.12, dependencies managed with `uv`.

## Commands

```bash
uv sync                      # install dependencies into .venv
uv run fastapi dev main.py   # dev server with reload (http://127.0.0.1:8000)
uv run fastapi run main.py   # non-reload server
uv add <package>             # add a dependency (updates pyproject.toml + uv.lock)
```

API docs: `/docs` (Swagger), `/scalar_docs` (Scalar).

The repo has no test suite and no linter or formatter configured.

## Configuration

`database/config.py` reads `POSTGRES_SERVER`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB` from `./.env` (path relative to the working directory, so run commands from the repo root). `settings` is built at import time, so a missing variable fails on import. A running Postgres is required: there is no SQLite fallback (`sqlite.db` is a leftover from an earlier version).

## Architecture

Request flow: `api/router.py` → `ServiceDep` (`api/dependencies.py`) → `ShipmentService` (`api/services/shipment.py`) → `AsyncSession` → Postgres.

- **Session lifecycle** (`database/session.py`): one module-level `engine` (with `echo=True`, so every SQL statement is logged) and one `async_sessionmaker` (with `expire_on_commit=False`) are created at import. `get_session` yields a new session per request. `SessionDep` and `ServiceDep` are `Annotated[..., Depends(...)]` aliases; new endpoints should take `service: ServiceDep` rather than a raw session.
- **Schema creation**: there are no migrations. On startup, `lifespan_handler` in `main.py` calls `create_db_tables()`, which runs `SQLModel.metadata.create_all`. That only creates missing tables and never alters existing ones, so changing a column on `Shipment` means dropping or altering the table by hand. New table models must be imported inside `create_db_tables` so they are registered on the metadata.
- **Models vs schemas**: `database/models.py` holds the SQLModel table (`Shipment`) and the `ShipmentStatus` enum. `api/schemas/shipment.py` holds plain Pydantic request and response models (`ShipmentCreate`, `ShipmentRead`, `ShipmentUpdate`) that reuse that enum. The service turns a `ShipmentCreate` into a `Shipment` and sets the server-side fields itself: `status=placed`, `estimated_delivery=now(UTC)+3 days`.
- **Timezones**: `estimated_delivery` uses an explicit `sa_column=Column(DateTime(timezone=True))` so that timezone-aware `datetime.now(UTC)` values persist. Keep datetimes timezone-aware.
- **Error handling**: the service layer raises `HTTPException` (404) directly for update and delete. The router handles the 404 for GET and the 400 for an empty PATCH body.
- **Endpoints**: everything lives under `/shipment/`, with `id` passed as a query parameter (not a path parameter) for GET, PATCH and DELETE.

## Conventions

Code comments and `docs/codebase-explained.html` are written in Hinglish; follow that style when adding explanatory comments.

## Explanation Rules

When asked to explain something, please use very simple english or hinglish.
When asked to create an HTML doc in /docs or create an explanation artifact, please create an interactive one with flowcharts for easier explanation.