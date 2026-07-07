import json
import logging
import asyncpg
from config import DATABASE_URL
from urllib.parse import urlparse, urlunparse, parse_qs, urlencode
import uuid as uuid_lib

logger = logging.getLogger("thinkmeet.db")

_pool: asyncpg.Pool | None = None


def _sanitize_dsn(dsn: str) -> str:
    parsed = urlparse(dsn)
    params = parse_qs(parsed.query)
    allowed = {"sslmode", "sslrootcert", "sslcrl", "connect_timeout",
               "host", "port", "dbname", "user", "password", "passfile",
               "target_session_attrs", "sslcompression"}
    clean = {k: v for k, v in params.items() if k in allowed}
    query = urlencode(clean, doseq=True) if clean else ""
    return urlunparse(parsed._replace(query=query))


async def _init_conn(conn):
    await conn.set_type_codec(
        "jsonb",
        encoder=json.dumps,
        decoder=json.loads,
        schema="pg_catalog",
    )


async def connect_db():
    global _pool

    dsn = _sanitize_dsn(DATABASE_URL)
    parsed = urlparse(dsn)
    host = parsed.hostname or "unknown"
    port = parsed.port or 5432
    dbname = parsed.path.lstrip("/") if parsed.path else "unknown"

    masked = dsn
    if parsed.password:
        masked = masked.replace(parsed.password, "****")

    logger.info("Connecting to PostgreSQL — host=%s port=%s dbname=%s dsn=%s", host, port, dbname, masked)
    print(f"[database] Connecting: host={host} port={port} dbname={dbname} url={masked}", flush=True)

    try:
        _pool = await asyncpg.create_pool(
            dsn,
            min_size=2,
            max_size=10,
            command_timeout=30,
            init=_init_conn,
        )
        logger.info("PostgreSQL pool created successfully — host=%s dbname=%s", host, dbname)
        print(f"[database] Connected successfully — host={host} dbname={dbname}", flush=True)
    except asyncpg.InvalidPasswordError:
        logger.error("PostgreSQL connection failed — invalid password for user '%s'", parsed.user or "unknown")
        print(f"[database] FATAL: Invalid password for user '{parsed.user or 'unknown'}'", flush=True)
        raise
    except asyncpg.InvalidCatalogNameError:
        logger.error("PostgreSQL connection failed — database '%s' does not exist", dbname)
        print(f"[database] FATAL: Database '{dbname}' does not exist", flush=True)
        raise
    except asyncpg.CannotConnectNowError as e:
        logger.error("PostgreSQL connection failed — server not accepting connections: %s", e)
        print(f"[database] FATAL: Server not accepting connections: {e}", flush=True)
        raise
    except OSError as e:
        logger.error("PostgreSQL connection failed — %s (host=%s port=%s)", e, host, port)
        print(f"[database] FATAL: Cannot reach host '{host}:{port}' — {e}", flush=True)
        print(f"[database] Verify DATABASE_URL is correct and the host is resolvable.", flush=True)
        raise
    except Exception as e:
        logger.error("PostgreSQL connection failed — %s: %s", type(e).__name__, e)
        print(f"[database] FATAL: {type(e).__name__}: {e}", flush=True)
        raise


async def disconnect_db():
    global _pool
    if _pool:
        await _pool.close()
        _pool = None
        logger.info("PostgreSQL pool closed")
        print("[database] Disconnected", flush=True)


def get_pool() -> asyncpg.Pool:
    if _pool is None:
        raise RuntimeError("Database pool not initialized")
    return _pool


def _row_to_dict(row: asyncpg.Record | None) -> dict | None:
    if row is None:
        return None
    d = dict(row)
    for k, v in d.items():
        if isinstance(v, uuid_lib.UUID):
            d[k] = str(v)
        elif isinstance(v, str):
            if v.startswith("{") or v.startswith("["):
                try:
                    d[k] = json.loads(v)
                except (json.JSONDecodeError, ValueError):
                    pass
    return d


def _rows_to_dicts(rows: list[asyncpg.Record]) -> list[dict]:
    return [_row_to_dict(r) for r in rows]
