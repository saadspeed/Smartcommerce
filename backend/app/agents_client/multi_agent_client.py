import os
from pathlib import Path
from typing import Dict, Any

import requests
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parents[2]
ENV_PATH = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_PATH)


MULTI_AGENT_API_URL = os.getenv(
    "MULTI_AGENT_API_URL",
    "http://127.0.0.1:8001"
)

MULTI_AGENT_ENDPOINT = os.getenv(
    "MULTI_AGENT_ENDPOINT",
    "/ask"
)


def build_url(endpoint: str) -> str:
    base_url = MULTI_AGENT_API_URL.rstrip("/")
    endpoint = endpoint if endpoint.startswith("/") else f"/{endpoint}"
    return f"{base_url}{endpoint}"


def normalize_multi_agent_response(response_json: Any) -> Dict[str, Any]:
    if not isinstance(response_json, dict):
        return {
            "status": "success",
            "agent": None,
            "intent": None,
            "message": "Multi-agent response received",
            "data": {},
            "raw_response": response_json
        }

    selected_agent = (
        response_json.get("selected_agent")
        or response_json.get("agent")
        or response_json.get("agent_name")
        or response_json.get("Agent sélectionné")
    )

    intent = (
        response_json.get("intent")
        or response_json.get("detected_intent")
        or response_json.get("intention")
        or response_json.get("Intention détectée")
    )

    data = (
        response_json.get("data")
        or response_json.get("result")
        or response_json.get("response")
        or response_json.get("output")
        or response_json
    )

    return {
        "status": "success",
        "agent": selected_agent,
        "intent": intent,
        "message": "Multi-agent response received successfully",
        "data": data if isinstance(data, dict) else {"value": data},
        "raw_response": response_json
    }


def call_multi_agent(message: str) -> Dict[str, Any]:
    url = build_url(MULTI_AGENT_ENDPOINT)

    payload_options = [
        {"user_query": message},
        {"message": message},
        {"query": message},
        {"text": message}
    ]

    errors = []

    for payload in payload_options:
        try:
            response = requests.post(
                url,
                json=payload,
                timeout=60
            )

            if response.status_code in [404, 422]:
                errors.append({
                    "payload": payload,
                    "status_code": response.status_code,
                    "body": response.text
                })
                continue

            response.raise_for_status()

            return normalize_multi_agent_response(response.json())

        except requests.exceptions.RequestException as e:
            errors.append({
                "payload": payload,
                "error": str(e)
            })

    return {
        "status": "error",
        "agent": None,
        "intent": None,
        "message": "Multi-agent API unavailable or invalid request format.",
        "data": {
            "url": url,
            "errors": errors
        },
        "raw_response": None
    }


def call_recommendation_agent(customer_id: str | None, top_k: int = 10) -> Dict[str, Any]:
    message = (
        f"Je veux recommander des produits au client {customer_id}. "
        f"Retourne {top_k} produits recommandés."
    )

    return call_multi_agent(message)


def call_semantic_search_agent(query: str, top_k: int = 10) -> Dict[str, Any]:
    message = (
        f"Je cherche {query}. "
        f"Retourne {top_k} produits similaires."
    )

    return call_multi_agent(message)


def call_fraud_agent(
    order_id: int | None,
    customer_id: str | None,
    amount: float,
    payment_method: str
) -> Dict[str, Any]:
    """
    Formulation volontairement orientée prédiction transactionnelle.
    On évite 'analyse fraude' car le coordinator peut choisir SmartBI.
    """

    message = (
        f"Vérifie si cette transaction est frauduleuse. "
        f"Client {customer_id}. "
        f"Montant {amount}. "
        f"Type de transaction {payment_method}. "
        f"Order id {order_id}. "
        f"Retourne uniquement la prédiction fraude, le score de fraude, le niveau de risque et la décision."
    )

    return call_multi_agent(message)


def call_churn_agent(customer_id: str) -> Dict[str, Any]:
    """
    Formulation alignée avec les tests déjà réussis dans ton ancien système :
    'ce client risque de partir 12350'
    """

    message = (
        f"Ce client risque de partir {customer_id}. "
        f"Retourne le score churn, le niveau de risque, la raison principale et l'action recommandée."
    )

    return call_multi_agent(message)


def call_smartbi_agent(query: str) -> Dict[str, Any]:
    message = query

    return call_multi_agent(message)