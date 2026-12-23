from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from urllib.parse import urlparse
from app.config import settings


def ensure_mysql_database_exists(database_url: str) -> None:
    """Create the target MySQL database if it does not already exist."""
    if not database_url.startswith("mysql"):
        return
    parsed = urlparse(database_url.replace("mysql+pymysql://", "mysql://"))
    db_name = parsed.path.lstrip("/")
    if not db_name:
        return
    server_url = database_url.rsplit("/", 1)[0] + "/"
    tmp_engine = create_engine(server_url, pool_pre_ping=True)
    with tmp_engine.connect() as conn:
        conn.execute(text(f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"))
        conn.commit()
    tmp_engine.dispose()


ensure_mysql_database_exists(settings.DATABASE_URL)

engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
