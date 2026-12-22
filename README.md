# StockFlow
A MERN inventory management system for small shops and warehouses.

## Problem statement
Spreadsheets and notebooks make it hard to track stock, spot shortages and keep records accurate. StockFlow keeps products and every stock movement in one place.

## Features
Product CRUD, search, category and low-stock filters, pagination, stock in/out with reasons, movement history, dashboard totals and low-stock alerts.

## Technology stack
React, Vite, Tailwind CSS, React Router, Axios, Node.js, Express 5, MongoDB Atlas, Mongoose.

## Architecture
React pages → services (Axios) → Express routes → controllers → Mongoose models → MongoDB. Stock changes and their history record are saved in one transaction.

## Folder structure
- `client/src`: components, hooks, pages, services
- `server/src`: config, models, controllers, routes, middleware, utils
- `postman`: API test collection

## Installation and running
Needs Node.js 20.19+ or 22.12+.

1. `cd server && npm install`
2. Copy `.env.example` to `.env`
3. `npm run dev`
4. In a second terminal: `cd client && npm install && npm run dev`
5. Open http://localhost:5173

## MongoDB Atlas configuration
Create a cluster and database user, allow your IP under Network Access, and copy the connection string.

## Environment variables
| Name | Meaning |
|---|---|
| PORT | API port (default 5000; the Vite proxy expects 5000) |
| MONGODB_URI | Atlas connection string |

## API documentation
Success: `{ success, message, data }`. Error: `{ success, message, errors }`.

| Method | Path (under /api) | Input |
|---|---|---|
| POST | /products | name, sku, category, description, unit, purchasePrice, sellingPrice, quantity, minStockLevel |
| GET | /products | search, category, lowStock, page, limit |
| GET | /products/categories | |
| GET, PUT, DELETE | /products/:id | PUT ignores quantity |
| PATCH | /products/:id/stock | type (IN/OUT), quantity, reason |
| GET | /stock-movements | productId, page, limit |
| GET | /dashboard/stats | |

Status codes: 200, 201, 400, 404, 409 (duplicate SKU), 500.

## Postman testing
Import `postman/StockFlow.postman_collection.json` and run the whole collection in order.

## Screenshots
![Dashboard](docs/dashboard.png)

![Products](docs/products.png)

![Add product](docs/add_product.png)

![Stock history](docs/stock_history.png)

## Known limitations
No login or roles. Quantities are whole numbers. Prices are shown in INR. No automated unit tests.

## AI development experience
Claude (by Anthropic) generated the initial design and code. See the [Code0 development experience](docs/code0-usage.md) for five documented activities and evidence.
