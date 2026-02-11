"""
Request models for the RAG Assistant API.

This module defines the Pydantic models used to validate the structure of
incoming requests to the chat and ingestion endpoints.
"""
from pydantic import BaseModel, Field


class Salt(BaseModel):
    """
    Data model for a user's salt.

    Attributes:
        email (str): user email
        salt (str): corresponding salt
    """
    email: str = Field(
        ...,
        description="user email",
        examples=["example@email.com"],
    )
    salt: str = Field(
        ...,
        description="user salt",
        examples=["31ffa096df65d795fc1a103cbd1a285b"],
    )