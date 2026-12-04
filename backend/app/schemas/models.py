"""Pydantic models for Cyber Shield API endpoints."""

from __future__ import annotations

from pydantic import BaseModel, Field


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=6, max_length=128)
    language: str = Field(default="en", pattern="^(en|hi)$")


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=1, max_length=128)


class MessageScanRequest(BaseModel):
    text: str = Field(..., min_length=3, max_length=4000)
    channel: str = Field(default="sms", max_length=32)


class UrlScanRequest(BaseModel):
    url: str = Field(..., min_length=4, max_length=2000)


class SimulationSubmitRequest(BaseModel):
    scenario_id: int
    selected_answer: str = Field(..., pattern="^(scam|safe)$")
    flagged_clues: list[str] = Field(default_factory=list)


class LearningCompleteRequest(BaseModel):
    answers: list[int] = Field(default_factory=list)
