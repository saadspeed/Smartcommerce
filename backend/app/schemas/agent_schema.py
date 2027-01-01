from typing import Optional, Any, Dict
from pydantic import BaseModel


class AgentAskRequest(BaseModel):
    message: str


class RecommendationAgentRequest(BaseModel):
    customer_id: Optional[str] = None
    top_k: int = 10


class SemanticSearchAgentRequest(BaseModel):
    query: str
    top_k: int = 10


class FraudAgentRequest(BaseModel):
    order_id: Optional[int] = None
    customer_id: Optional[str] = None
    amount: float
    payment_method: str


class ChurnAgentRequest(BaseModel):
    customer_id: str


class SmartBIAgentRequest(BaseModel):
    query: str


class AgentResponse(BaseModel):
    status: str
    agent: Optional[str] = None
    intent: Optional[str] = None
    message: Optional[str] = None
    data: Optional[Dict[str, Any]] = None
    raw_response: Optional[Any] = None