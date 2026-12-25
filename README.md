
# Nexa – E-Commerce Store

A full-stack e-commerce web application built using React.js, Node.js, Express.js and MySQL. Nexa provides a smooth online shopping experience with user authentication, product management, wishlist, cart, checkout and order tracking.

## Features

### Customer Features
- User registration and login
- Secure password hashing and JWT authentication
- Browse products dynamically from the database
- Search, filter and sort products
- Product details and reviews
- Add and remove wishlist items
- Shopping cart with quantity management
- Checkout with delivery information
- Place orders and view order history

### Admin Features
- Admin dashboard
- Add new products
- Update existing products
- Delete products
- View customer orders
- Update order status
- Manage store inventory

## Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- REST API
- JWT Authentication
- bcrypt

### Database
- MySQL

## Project Structure

```text
CodeAlpha_EcommerceStore/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── style.css
│   │   └── ...
│   └── package.json
│
├── backend/
│   ├── ...
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd CodeAlpha_EcommerceStore
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure your environment variables in a `.env` file.

Required configuration:
- PORT
- Database host
- Database user
- Database password
- Database name
- JWT secret

Start the backend:

```bash
npm start
```

Use the appropriate development command if your backend uses a different script.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL shown by Vite, usually:

```text
http://localhost:5173
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/products | Get all products |
| GET | /api/products/:id | Get product details |
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| POST | /api/reviews/:productId | Submit product review |
| GET | /api/admin/stats | Admin statistics |
| GET | /api/admin/orders | Get all orders |

Additional admin product and order management endpoints are available in the backend.

## Security

- Password hashing using bcrypt
- JWT-based authentication
- Protected admin routes
- Environment variables for sensitive configuration

## Future Improvements

- Online payment gateway integration
- Product image upload
- Email order confirmation
- Advanced analytics
- Product recommendations

## Author

Developed as a full-stack e-commerce project for the CodeAlpha internship.

---

**Nexa – Shop Smart. Shop Simple.**
