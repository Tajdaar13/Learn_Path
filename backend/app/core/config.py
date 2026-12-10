"""
Loads environment variables once and exposes them as a single settings
object, so no other module needs to call load_dotenv() or os.getenv()
directly.
"""

import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    YOUTUBE_API_KEY: str = os.getenv("YOUTUBE_API_KEY", "")
    APP_ENV: str = os.getenv("APP_ENV", "")

    def validate(self) -> list:
        """Returns a list of missing required keys, empty if all present."""
        missing = []
        for key in ["SUPABASE_URL", "SUPABASE_KEY", "GEMINI_API_KEY", "YOUTUBE_API_KEY"]:
            if not getattr(self, key):
                missing.append(key)
        return missing


settings = Settings()