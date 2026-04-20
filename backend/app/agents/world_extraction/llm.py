"""LLM factory cho World Extraction Agent.

Strategy: gemini-2.5-flash (primary) với fallback sang gemini-2.0-flash
khi gặp lỗi 503 UNAVAILABLE (Gemini quá tải).

Hai loại LLM được cung cấp:
  - `extraction_llm`: Raw LLM (không structured) — dùng khi không cần JSON schema.
  - `build_structured_llm(schema)`: LLM với `.with_structured_output(schema)` và fallback
    — dùng cho các nodes cần output JSON có cấu trúc rõ ràng. Eliminates json.loads().
"""
from __future__ import annotations
from typing import Any

from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import get_settings

settings = get_settings()


def build_llm_with_fallback(
    primary_model: str = "gemini-2.5-flash",
    fallback_model: str = "gemini-2.0-flash",
    temperature: float = 0.5,
):
    """Tạo LLM chain với fallback model.

    Khi primary model trả về 503 / 429, LangChain tự động thử fallback_model.

    Args:
        primary_model: Model ưu tiên dùng trước (mặc định gemini-2.5-flash).
        fallback_model: Model dự phòng khi primary fail (mặc định gemini-2.0-flash).
        temperature: Nhiệt độ sampling.

    Returns:
        RunnableWithFallbacks — sử dụng như ChatModel bình thường.
    """
    _api_key = settings.GOOGLE_API_KEY

    primary = ChatGoogleGenerativeAI(
        model=primary_model,
        google_api_key=_api_key,
        temperature=temperature,
    )
    fallback = ChatGoogleGenerativeAI(
        model=fallback_model,
        google_api_key=_api_key,
        temperature=temperature,
    )
    return primary.with_fallbacks([fallback])


def build_structured_llm(
    schema: type,
    primary_model: str = "gemini-2.5-flash",
    fallback_model: str = "gemini-2.0-flash",
    temperature: float = 0.5,
) -> Any:
    """Tạo LLM chain với structured output (Pydantic schema) và fallback model.

    Khác với `build_llm_with_fallback()`, hàm này gọi `.with_structured_output(schema)`
    trên từng model TRƯỚC khi chain fallback — đây là cách duy nhất đúng vì
    `with_structured_output` là method của `BaseChatModel`, không phải `RunnableWithFallbacks`.

    LLM sẽ trả về Pydantic object trực tiếp — không cần json.loads() hay _strip_code_fences().

    Args:
        schema: Pydantic model class định nghĩa output structure.
        primary_model: Model ưu tiên (mặc định gemini-2.5-flash).
        fallback_model: Model dự phòng (mặc định gemini-2.0-flash).
        temperature: Nhiệt độ sampling.

    Returns:
        Runnable trả về instance của `schema` sau khi invoke.
    """
    _api_key = settings.GOOGLE_API_KEY

    primary = ChatGoogleGenerativeAI(
        model=primary_model,
        google_api_key=_api_key,
        temperature=temperature,
    ).with_structured_output(schema)

    fallback = ChatGoogleGenerativeAI(
        model=fallback_model,
        google_api_key=_api_key,
        temperature=temperature,
    ).with_structured_output(schema)

    return primary.with_fallbacks([fallback])


# Singleton — dùng chung toàn bộ world_extraction agent
extraction_llm = build_llm_with_fallback()
