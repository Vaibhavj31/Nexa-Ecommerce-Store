# 🛍️ Nexa – E-Commerce Store

**Shop Smart. Shop Simple.**

Nexa is a full-stack e-commerce web application designed to provide a smooth and convenient online shopping experience. It includes secure user authentication, dynamic product browsing, wishlist management, shopping cart, checkout, order tracking and an admin dashboard.

Built using **React.js, Node.js, Express.js and MySQL**.

---

## ✨ Features

### 👤 Customer Features
- User registration and login.
- Secure authentication using JWT.
- Password hashing using bcrypt.
- Browse products dynamically from MySQL.
- Search products by name.
- Filter products by category and stock.
- Sort products by price.
- View detailed product information.
- Add and remove products from wishlist.
- Shopping cart with quantity management.
- Checkout with delivery details.
- Place orders and view order history.
- Submit product reviews.

### 🛠️ Admin Features
- Admin dashboard.
- Add new products.
- Update existing products.
- Delete products.
- View customer orders.
- Update order status.
- Manage product inventory.

---

## 🖥️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| JavaScript | Application logic |
| CSS | Styling and responsive design |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MySQL | Database management |
| JWT | Authentication |
| bcrypt | Password hashing |

---

## 📸 Project Screenshots

### 1. Homepage
![Nexa Homepage](Screenshots/homepage.jpeg)

### 2. Product Listing
![Nexa Products](Screenshots/products.jpeg)

### 3. Shopping Cart
![Nexa Cart](Screenshots/cart.jpeg)

### 4. Checkout
![Nexa Checkout](Screenshots/checkout.jpeg)

### 5. Order History
![Nexa Orders](Screenshots/orders.jpeg)

### 6. Admin Dashboard
![Nexa Admin Dashboard](Screenshots/admin.jpeg)

---

## 📂 Project Structure

```text
Nexa-Ecommerce-Store/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── adminMiddleware.js
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── productRoutes.js
│   │   └── reviewRoutes.js
│   ├── server.js
│   └── package.json
│
├── database/
│   └── schema.sql
│
├── Screenshots/
│   ├── homepage.jpeg
│   ├── products.jpeg
│   ├── cart.jpeg
│   ├── checkout.jpeg
│   ├── orders.jpeg
│   └── admin.jpeg
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Vaibhavj31/Nexa-Ecommerce-Store.git
cd Nexa-Ecommerce-Store
```

### 2. Database Setup

1. Start your MySQL server.
2. Create a database.
3. Import the SQL file from `database/schema.sql`.
4. Configure your database credentials in the backend environment file.

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder with your own configuration:

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm start
```

Use the development command defined in your backend `package.json` if necessary.

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application:

```text
http://localhost:5173
```

---

## 🔗 API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | User login |
| GET | `/api/products` | Fetch all products |
| GET | `/api/products/:id` | Fetch product details |
| POST | `/api/reviews/:productId` | Submit a product review |
| GET | `/api/admin/stats` | Get admin statistics |
| GET | `/api/admin/orders` | Fetch all orders |

Additional endpoints support product management and order status updates.

---

## 🔐 Security
- Password hashing with bcrypt.
- JWT-based authentication.
- Protected routes for authorized users.
- Environment variables for sensitive configuration.
- `.env` files excluded from Git.

---

## 🚀 Future Enhancements
- Online payment gateway integration.
- Email order confirmations.
- Product image upload functionality.
- Advanced sales analytics.
- Personalized product recommendations.

---

## 👨‍💻 Author

**Vaibhav Jain**

BTech CSE Student | Java Developer | DSA Enthusiast

**Project:** Nexa – E-Commerce Store  
**Internship:** CodeAlpha

GitHub: [Vaibhavj31](https://github.com/Vaibhavj31)

---

<p align="center">

### 🛍️ Nexa – Shop Smart. Shop Simple.

*Built with passion and continuous learning.*

</p>