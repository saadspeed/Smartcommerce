from typing import Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import inspect

def generate_smartbi_dashboard(query: str, db: Session) -> Dict[str, Any]:
    # 1. Inspect tables in the database
    try:
        inspector = inspect(db.bind)
        existing_tables = inspector.get_table_names()
    except Exception:
        existing_tables = []

    query_lower = query.lower()
    
    # 2. Determine domain and configs based on query keywords
    if "mensuell" in query_lower or "monthly" in query_lower or "par mois" in query_lower or "évolution" in query_lower:
        domain = "sales"
        title = "Évolution des ventes mensuelles"
        explanation = "Ce tableau de bord montre l'évolution du chiffre d'affaires et du nombre de commandes par mois."
        
        table_exists = "orders" in existing_tables
        
        kpis = [
            {
                "kpi_id": "total_revenue",
                "name": "Total Revenue",
                "description": "Revenu global généré par l'ensemble des commandes."
            },
            {
                "kpi_id": "total_orders",
                "name": "Total Orders",
                "description": "Nombre total de commandes passées dans le système."
            },
            {
                "kpi_id": "avg_basket_value",
                "name": "Average Basket Value",
                "description": "Valeur moyenne du panier d'achat par transaction."
            }
        ] if table_exists else []
        
        charts = [
            {
                "chart_id": "monthly_sales_trend",
                "title": "Évolution Mensuelle des Ventes",
                "description": "Courbe du chiffre d'affaires généré par mois.",
                "chart_type": "line",
                "x_axis_semantic": "month",
                "y_axis_semantic": "revenue"
            }
        ] if table_exists else []
        
        sql = "SELECT DATE_TRUNC('month', created_at) as month, SUM(total_amount) as revenue, COUNT(id) as orders FROM orders GROUP BY 1 ORDER BY 1;"
        dax = "Total Revenue = SUM(Orders[TotalAmount])\nTotal Orders = COUNT(Orders[Id])\nAverage Basket = [Total Revenue] / [Total Orders]"

    elif "pays" in query_lower or "country" in query_lower or "par pays" in query_lower:
        domain = "sales"
        title = "Analyse des ventes par Pays"
        explanation = "Répartition géographique des commandes et du chiffre d'affaires."
        
        table_exists = "orders" in existing_tables
        
        kpis = [
            {
                "kpi_id": "total_revenue",
                "name": "Total Revenue",
                "description": "Revenu global généré par pays."
            },
            {
                "kpi_id": "total_orders",
                "name": "Total Orders",
                "description": "Volume global de commandes passées par pays."
            }
        ] if table_exists else []
        
        charts = [
            {
                "chart_id": "sales_by_country",
                "title": "Ventes par Pays",
                "description": "Graphique en barres représentant les revenus par pays.",
                "chart_type": "bar",
                "x_axis_semantic": "country",
                "y_axis_semantic": "revenue"
            }
        ] if table_exists else []
        
        sql = "SELECT shipping_country as country, SUM(total_amount) as revenue, COUNT(id) as orders FROM orders GROUP BY 1 ORDER BY 2 DESC;"
        dax = "Revenue By Country = CALCULATE(SUM(Orders[TotalAmount]), ALLSELECTED(Orders[shipping_country]))"

    elif "fraude" in query_lower or "fraud" in query_lower or "risk" in query_lower or "paiement" in query_lower:
        domain = "fraud"
        title = "Analyse de la fraude sur les paiements"
        explanation = "Suivi des transactions suspectes et évaluation du taux de fraude par mode de paiement."
        
        table_exists = "payments" in existing_tables
        
        kpis = [
            {
                "kpi_id": "total_transactions",
                "name": "Total Transactions",
                "description": "Volume total de transactions traitées dans le système."
            },
            {
                "kpi_id": "fraud_transactions",
                "name": "Fraudulent Transactions",
                "description": "Nombre total de paiements marqués à risque élevé de fraude."
            },
            {
                "kpi_id": "fraud_rate",
                "name": "Fraud Rate",
                "description": "Pourcentage de transactions jugées frauduleuses."
            }
        ] if table_exists else []
        
        charts = [
            {
                "chart_id": "fraud_by_payment_method",
                "title": "Fraude par Type de Paiement",
                "description": "Répartition des suspicions de fraude par méthode de paiement.",
                "chart_type": "pie",
                "x_axis_semantic": "category",
                "y_axis_semantic": "value"
            }
        ] if table_exists else []
        
        sql = "SELECT payment_method, COUNT(id) as total_tx, SUM(CASE WHEN risk_level = 'High Risk' THEN 1 ELSE 0 END) as fraud_tx, ROUND(100.0 * SUM(CASE WHEN risk_level = 'High Risk' THEN 1 ELSE 0 END) / COUNT(id), 2) as fraud_rate FROM payments GROUP BY 1;"
        dax = "Total Transactions = COUNT(Payments[Id])\nFraudulent Transactions = CALCULATE(COUNT(Payments[Id]), Payments[RiskLevel] = \"High Risk\")\nFraud Rate = [Fraudulent Transactions] / [Total Transactions]"

    else:
        # Default generic sales view dashboard
        domain = "sales"
        title = "Tableau de bord Général Ventes"
        explanation = "Vue globale par défaut sur les ventes et commandes."
        
        table_exists = "orders" in existing_tables
        
        kpis = [
            {
                "kpi_id": "total_revenue",
                "name": "Total Revenue",
                "description": "Revenu total par défaut."
            },
            {
                "kpi_id": "total_orders",
                "name": "Total Orders",
                "description": "Nombre de commandes par défaut."
            }
        ] if table_exists else []
        
        charts = [
            {
                "chart_id": "general_sales_trend",
                "title": "Évolution Générale des Ventes",
                "description": "Courbe de tendance générale des ventes.",
                "chart_type": "line",
                "x_axis_semantic": "month",
                "y_axis_semantic": "revenue"
            }
        ] if table_exists else []
        
        sql = "SELECT DATE_TRUNC('month', created_at) as month, SUM(total_amount) as revenue FROM orders GROUP BY 1 ORDER BY 1;"
        dax = "Total Revenue = SUM(Orders[TotalAmount])"

    return {
        "status": "success",
        "agent": "SmartBI Agent",
        "intent": "smartbi_generation",
        "message": "Dashboard generated successfully",
        "data": {
            "domain": domain,
            "query": query,
            "dashboard_config": {
                "title": title,
                "explanation": explanation,
                "kpis": kpis,
                "charts": charts
            },
            "sql": sql,
            "dax": dax
        },
        "raw_response": {
            "domain": domain,
            "query": query,
            "dashboard_config": {
                "title": title,
                "explanation": explanation,
                "kpis": kpis,
                "charts": charts
            },
            "sql": sql,
            "dax": dax
        }
    }
