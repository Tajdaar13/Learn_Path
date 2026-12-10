"""
Initializes a single shared Supabase client, so no other module needs
to construct its own connection.
"""

from supabase import create_client, Client

from app.core.config import settings

_supabase_client: Client = None

if settings.SUPABASE_URL and settings.SUPABASE_KEY:
    _supabase_client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)


def get_supabase_client() -> Client:
    if _supabase_client is None:
        raise RuntimeError("Supabase client is not configured — check SUPABASE_URL/SUPABASE_KEY in .env")
    return _supabase_client