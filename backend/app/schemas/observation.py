from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

ObservationCategory = Literal[
    "ballot_materials",
    "voting_process",
    "accessibility",
    "security",
    "information",
    "other",
]


class ObservationCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    state: str = Field(min_length=2, max_length=80)
    local_government_area: str = Field(min_length=2, max_length=120)
    ward: str = Field(min_length=1, max_length=120)
    polling_unit_reference: str | None = Field(default=None, max_length=160)
    category: ObservationCategory
    observed_at: datetime
    summary: str = Field(min_length=10, max_length=160)
    details: str = Field(min_length=20, max_length=2000)

    @field_validator("observed_at")
    @classmethod
    def normalize_observed_at(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("Observation time must include a timezone")
        return value.astimezone(timezone.utc)


class ObservationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    state: str
    local_government_area: str
    ward: str
    polling_unit_reference: str | None
    category: ObservationCategory
    observed_at: datetime
    summary: str
    details: str
    status: Literal["unverified"]
    created_at: datetime
