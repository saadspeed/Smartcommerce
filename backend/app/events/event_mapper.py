from app.events.event_topics import (
    USER_EVENTS,
    PRODUCT_EVENTS,
    CART_EVENTS,
    ORDER_EVENTS,
    PAYMENT_EVENTS,
    FRAUD_EVENTS,
    AGENT_EVENTS,
    ADMIN_EVENTS,
    PLATFORM_EVENTS,
)


USER_EVENT_TYPES = [
    "user_registered",
    "user_logged_in",
    "user_login_failed",
    "user_registration_failed",
    "current_user_checked",
]


PRODUCT_EVENT_TYPES = [
    "product_created",
    "product_list_viewed",
    "product_viewed",
    "product_searched",
    "categories_viewed",
    "category_viewed",
]


CART_EVENT_TYPES = [
    "add_to_cart",
    "update_cart_item",
    "delete_cart_item",
    "clear_cart",
]


ORDER_EVENT_TYPES = [
    "order_created",
    "admin_order_deleted",
]


PAYMENT_EVENT_TYPES = [
    "payment_done",
]


FRAUD_EVENT_TYPES = [
    "fraud_checked",
    "fraud_detected",
    "fraud_analysis_requested",
]


AGENT_EVENT_TYPES = [
    "recommendation_requested",
    "semantic_search_requested",
    "churn_analysis_requested",
    "smartbi_query_requested",
    "multi_agent_question_asked",
]


ADMIN_EVENT_TYPES = [
    "admin_dashboard_viewed",
]


def infer_event_topic(event_type: str) -> str:
    event_type = (event_type or "").lower()

    if event_type in USER_EVENT_TYPES:
        return USER_EVENTS

    if event_type in PRODUCT_EVENT_TYPES:
        return PRODUCT_EVENTS

    if event_type in CART_EVENT_TYPES:
        return CART_EVENTS

    if event_type in ORDER_EVENT_TYPES:
        return ORDER_EVENTS

    if event_type in PAYMENT_EVENT_TYPES:
        return PAYMENT_EVENTS

    if event_type in FRAUD_EVENT_TYPES:
        return FRAUD_EVENTS

    if event_type in AGENT_EVENT_TYPES:
        return AGENT_EVENTS

    if event_type in ADMIN_EVENT_TYPES:
        return ADMIN_EVENTS

    return PLATFORM_EVENTS