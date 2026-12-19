# ShopSphere (E-Commerce Web App)

A full-stack e-commerce web application built with **Django REST Framework** (backend) and **React + Vite + Tailwind CSS** (frontend), featuring JWT authentication, shopping cart, Cash on Delivery (COD), and **Razorpay** online payment integration.

## Features

- Browse products, search by name, filter by category, and view product details
- User registration, login, and JWT authentication (with automatic token refresh)
- User profile view, edit phone/address, and order history
- Persistent shopping cart (stored in `localStorage`) with live item count badge
- Checkout with **Cash on Delivery** and **Razorpay** online payment (order creation + server-side signature verification + atomic stock updates)
- Environment-based configuration for all API keys and database credentials

## Project Structure

```text
ecommerce-web/
├── backend/
│   ├── ecommerce_main/     # Django settings and root URLs
│   ├── store/              # Models, serializers, views, and API routes
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── Components/     # Pages and UI components
│   │   └── Context/        # Auth and Cart contexts
│   ├── axiosInstance.js    # Axios client with JWT interceptors
│   ├── index.html          # Includes Razorpay checkout.js
│   └── .env.example
├── .gitignore
└── README.md
```

## Tech Stack

- **Backend:** Python 3.12, Django 6, Django REST Framework, SimpleJWT, django-cors-headers, django-filter, PostgreSQL, Razorpay Python SDK
- **Frontend:** React 19, Vite, React Router, Axios, Tailwind CSS

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
python3 -m venv env
source env/bin/activate
pip install -r requirements.txt
```

Create your local environment file from the template:

```bash
cp .env.example .env
```

Update `backend/.env` with your PostgreSQL credentials, Django `SECRET_KEY`, and **Razorpay Test Keys** (`RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`). Never commit `.env` to Git.

Run migrations and start the server:

```bash
python manage.py migrate
python manage.py createsuperuser   # optional, to add products/categories via /admin/
python manage.py runserver 127.0.0.1:8000
```

### 2. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev -- --host localhost --port 5173
```

Open `http://localhost:5173/` in your browser.

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/register/` | Public | Register a new user |
| `POST` | `/api/token/` | Public | Obtain JWT access & refresh tokens |
| `POST` | `/api/token/refresh/` | Public | Refresh JWT access token |
| `GET` | `/api/products/` | Public | List products (`?category=`, `?search=`, `?ordering=p_price`) |
| `GET` | `/api/products/<id>/` | Public | Product details |
| `POST` | `/api/products/` | Admin | Create product |
| `GET` | `/api/categories/` | Public | List categories |
| `POST` | `/api/categories/` | Admin | Create category |
| `GET` / `PATCH` | `/api/profile/` | Bearer JWT | View or update user profile |
| `GET` | `/api/orders/` | Bearer JWT | List logged-in user's orders |
| `POST` | `/api/orders/place/` | Bearer JWT | Place a Cash on Delivery order |
| `POST` | `/api/create-razorpay-order/` | Bearer JWT | Create order & Razorpay order ID |
| `POST` | `/api/verify-razorpay-payment/` | Bearer JWT | Verify Razorpay payment signature & confirm order |

## Razorpay Notes

- **Test Mode:** Use keys starting with `rzp_test_...` in `backend/.env`. Only the public Key ID is returned to the frontend; `RAZORPAY_KEY_SECRET` stays strictly on the backend.
- **IP Whitelisting:** If you get `Access Denied` when creating orders, check **Razorpay Dashboard → Settings → IP whitelist** and add your current public IPv4 (or disable IP whitelisting for Test Mode).
- **Test Payments:** In Test Mode checkout, use Visa test card `4100 2800 0000 1007` (any future expiry, any 3-digit CVV, OTP `1234` for success) or UPI `success@razorpay` / `failure@razorpay`.

## Security Checklist

- Real `.env` files are excluded via `.gitignore` (use `.env.example` as the committed template).
- Keep `backend/.env` permissions restricted (`chmod 600 backend/.env`).
- Never place `RAZORPAY_KEY_SECRET`, Django `SECRET_KEY`, or DB passwords in `frontend/.env` or client code.
- Set `DEBUG=False` and rotate all secrets (including Razorpay keys and Django `SECRET_KEY`) before deploying to production.
