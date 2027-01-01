README BACKEND - SmartCommerce Web Platform

==================================================
1. OBJECTIF DU BACKEND
==================================================

Ce backend représente la partie métier de la plateforme SmartCommerce Web Platform.

Il permet de gérer :

- Authentification client/admin
- JWT
- Rôles client et admin
- Catalogue produits
- Recherche produits
- Panier
- Commandes
- Paiements
- Détection fraude automatique via Fraud Agent
- Dashboard admin
- Connexion avec le système multi-agents SmartCommerce AI

Le backend web tourne sur :

http://127.0.0.1:8000

Le backend multi-agents tourne sur :

http://127.0.0.1:8001


==================================================
2. STRUCTURE PRINCIPALE
==================================================

backend/
│
├── app/
│   ├── agents_client/
│   ├── auth/
│   ├── database/
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   ├── services/
│   ├── main.py
│   ├── seed_products.py
│   └── seed_customers.py
│
├── data/
│   ├── product_features_clean.csv
│   ├── dim_customer_clean.csv
│   └── customer_features_clean.csv
│
├── .env.example
├── requirements.txt
└── README_BACKEND.txt


==================================================
3. CONFIGURATION POSTGRESQL
==================================================

Créer une base de données PostgreSQL :

smartcommerce_web

Ensuite créer un fichier .env dans le dossier backend.

Copier le contenu de .env.example dans .env :

DATABASE_URL=postgresql://postgres:TON_MOT_DE_PASSE@localhost:5432/smartcommerce_web

SECRET_KEY=YOUR_PRIVATE_JWT_KEY
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

MULTI_AGENT_API_URL=http://127.0.0.1:8001
MULTI_AGENT_ENDPOINT=/ask

Remplacer TON_MOT_DE_PASSE par le vrai mot de passe PostgreSQL.


==================================================
4. INSTALLATION
==================================================

Ouvrir PowerShell dans le dossier backend :

cd SmartCommerce_Web_Platform\backend

Créer l'environnement virtuel :

python -m venv venv

Activer l'environnement :

.\venv\Scripts\Activate.ps1

Installer les dépendances :

pip install -r requirements.txt

Si problème avec bcrypt/passlib :

pip uninstall bcrypt passlib -y
pip install passlib==1.7.4 bcrypt==4.0.1
pip freeze > requirements.txt


==================================================
5. LANCER LE BACKEND WEB
==================================================

Toujours lancer avec cette commande :

.\venv\Scripts\python.exe -m uvicorn app.main:app --reload

Ne pas utiliser simplement :

uvicorn app.main:app --reload

car cela peut utiliser Python global au lieu du venv.

Swagger backend web :

http://127.0.0.1:8000/docs


==================================================
6. LANCER LE BACKEND MULTI-AGENTS
==================================================

Ouvrir un deuxième terminal.

Aller dans le projet multi-agents :

cd chemin\vers\smartcommerce_multi_agents

Lancer le système multi-agents sur le port 8001 :

python -m uvicorn app.main:app --reload --port 8001

Swagger multi-agents :

http://127.0.0.1:8001/docs

Le endpoint principal utilisé est :

POST /ask


==================================================
7. IMPORTER LES VRAIS PRODUITS
==================================================

Mettre le fichier suivant dans backend/data :

product_features_clean.csv

Puis exécuter :

.\venv\Scripts\python.exe -m app.seed_products

Résultat attendu :

- Produits importés : environ 4585
- Prix produit basé sur AvgPrice
- Catégorie générée automatiquement depuis la description


==================================================
8. IMPORTER LES VRAIS CLIENTS
==================================================

Mettre les fichiers suivants dans backend/data :

dim_customer_clean.csv
customer_features_clean.csv

Puis exécuter :

.\venv\Scripts\python.exe -m app.seed_customers

Résultat attendu :

- Clients importés : 5862
- Email généré : customer_12347@smartcommerce.com
- Mot de passe par défaut : YOUR_PRIVATE_PASSWORD
- Rôle : client


==================================================
9. COMPTES DE TEST
==================================================

Admin :

email : admin@test.com
password : YOUR_PRIVATE_PASSWORD

Client dataset :

email : customer_14880@smartcommerce.com
password : YOUR_PRIVATE_PASSWORD

Autre exemple :

email : customer_12347@smartcommerce.com
password : YOUR_PRIVATE_PASSWORD


==================================================
10. ROUTES PRINCIPALES
==================================================

AUTH :

POST /auth/register
POST /auth/login
GET  /auth/me

PRODUCTS :

GET  /products/
GET  /products/search
GET  /products/categories
GET  /products/by-category/{category}
GET  /products/{product_id}
POST /products/

CLIENT :

GET /client/profile

CART :

GET    /cart/
POST   /cart/items
PUT    /cart/items/{item_id}
DELETE /cart/items/{item_id}
DELETE /cart/

ORDERS :

POST /orders/
GET  /orders/
GET  /orders/{order_id}

PAYMENTS :

POST /payments/checkout
GET  /payments/
GET  /payments/{payment_id}

ADMIN :

GET /admin/dashboard
GET /admin/customers
GET /admin/products
GET /admin/orders
GET /admin/payments
GET /admin/fraud-alerts

AGENTS :

POST /agents/ask
POST /agents/recommendations
POST /agents/semantic-search
POST /agents/fraud-analysis
POST /agents/churn-analysis
POST /agents/smartbi


==================================================
11. TEST RAPIDE DU PARCOURS CLIENT
==================================================

1. Login client :

POST /auth/login

{
  "email": "customer_14880@smartcommerce.com",
  "password": "YOUR_PRIVATE_PASSWORD"
}

2. Authorize avec le token client.

3. Ajouter un produit au panier :

POST /cart/items

{
  "product_id": 1,
  "quantity": 2
}

4. Créer une commande :

POST /orders/

5. Payer la commande :

POST /payments/checkout

{
  "order_id": 1,
  "payment_method": "TRANSFER"
}

Résultat attendu :

- status = accepted
- fraud_score rempli
- risk_level = Low Risk ou autre niveau retourné par Fraud Agent


==================================================
12. TEST RAPIDE ADMIN
==================================================

1. Login admin :

POST /auth/login

{
  "email": "admin@test.com",
  "password": "YOUR_PRIVATE_PASSWORD"
}

2. Authorize avec le token admin.

3. Tester :

GET /admin/dashboard
GET /admin/payments
GET /admin/orders
GET /admin/fraud-alerts

4. Tester les agents admin :

POST /agents/churn-analysis

{
  "customer_id": "12350"
}

POST /agents/smartbi

{
  "query": "Je veux analyser les ventes par pays"
}

POST /agents/fraud-analysis

{
  "order_id": 1,
  "customer_id": "12347",
  "amount": 500,
  "payment_method": "TRANSFER"
}


==================================================
13. IMPORTANT AVANT D'ENVOYER LE PROJET
==================================================

Ne pas envoyer le dossier :

backend/venv/

Ne pas envoyer le fichier :

backend/.env

Envoyer seulement :

backend/app/
backend/data/
backend/.env.example
backend/requirements.txt
backend/README_BACKEND.txt
frontend/

Le camarade doit recréer son propre venv et son propre .env.