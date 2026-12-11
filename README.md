# LUX SPACE — React 5: Order Processing System

React 5 extends the supplied LUX SPACE React 4 Shopping Cart project. It preserves the React/Vite frontend, Express API, MongoDB models, authentication, customer/admin roles, product catalogue, shopping cart, profile and password-management experience.

## React 5 features

### Customer
- Browse products and manage a MongoDB-backed, user-specific cart.
- Proceed from the cart to checkout.
- Capture customer name, email and phone number.
- Enter and review a delivery address (address lines, city, state, PIN code and country).
- Review product names, quantities, subtotals, delivery fee and final total.
- Place an order using server-side cart data and product prices.
- Receive a unique order confirmation number.
- View order history and track order status: Placed, Processing, Shipped and Delivered.
- See the order's saved customer, delivery and item details.

### Admin
- Retains product creation and account management.
- View all customer orders.
- Update order status to Placed, Processing, Shipped, Delivered or Cancelled.

### Data and security
- MongoDB stores orders in a dedicated `orders` collection.
- Each order is associated with the authenticated customer ID.
- Customers can only view their own orders; administrators can view and update all orders.
- The server builds order line items and totals from the database-backed cart, not prices sent by the browser.
- The cart is cleared only after the order has been successfully saved.
- This academic demonstration does not collect online payments.

## Project structure

```text
LUX_SPACE_REACT_05/
├── Client/
│   └── src/
│       ├── pages/
│       │   ├── Checkout.jsx
│       │   ├── Orders.jsx
│       │   └── ...existing React 4 pages
│       ├── App.jsx
│       └── App.css
└── server/
    ├── models/
    │   ├── Order.js
    │   └── ...existing React 4 models
    ├── routes/
    │   ├── orders.js
    │   └── ...existing React 4 routes
    └── server.js
```

## Setup

Requirements: Node.js 20.19+ or 22.12+, and MongoDB Community Server or MongoDB Atlas.

### 1. Backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and configure your own MongoDB URI, JWT secret and admin credentials. Then:

```bash
npm run create-admin
npm run dev
```

The API runs at `http://localhost:5000`.

### 2. Frontend

Open a second terminal:

```bash
cd Client
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

## Test React 5

1. Start MongoDB, backend and frontend.
2. Log in as Admin and add products if the catalogue is empty.
3. Log in or register as a customer.
4. Add products to the cart and open Cart.
5. Select **Continue to checkout**.
6. Enter customer contact details and delivery address.
7. Review the order summary and select **Place order**.
8. Confirm that the confirmation number appears on Order History.
9. Refresh the page and confirm the order remains in MongoDB.
10. Log in as Admin, open Orders and change the order status.
11. Return to the customer account and verify that the updated status appears in Order History.
12. Register a second customer and confirm they cannot see the first customer's orders.

## Order API

All endpoints require a valid JWT.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/orders` | Create an order from the authenticated customer's cart and checkout details |
| GET | `/api/orders` | List the signed-in customer's orders; admins receive all orders |
| GET | `/api/orders/:id` | Read an order (owner or admin only) |
| PATCH | `/api/orders/:id/status` | Admin-only order status update |

## Notes

- Delivery is currently free in this academic prototype; the fee is stored separately and included in the total calculation.
- No payment gateway is integrated.
- Order history is retained after the shopping cart is cleared.
- Do not upload your `.env` file or expose your JWT secret/admin password.
