# Grocery Store Simulator

Simple Spring Boot grocery store simulator with carts, JPA, and PostgreSQL.

## What The App Does

- Shows a grocery catalog on the home page
- Lets users search groceries by name
- Lets users pick quantity per item and add to cart
- Shows a toast confirmation when an item is added
- Provides a separate cart page to review/remove items and see totals
- Seeds grocery data from CSV at startup (when database is empty)

## Run with Docker

```bash
docker compose up --build
```

App runs at `http://localhost:8081`.

Frontend pages:
- Home groceries page: `http://localhost:8081/`
- Cart page: `http://localhost:8081/cart.html`

The app auto-seeds 30 grocery items on first startup.
Seed data source: `src/main/resources/data/groceries.csv`.

## How To Use The App

1. Start the app with Docker:

```bash
docker compose up --build
```

2. Open the home page:
   - `http://localhost:8081/`
3. Browse or search groceries.
4. For any item, choose a quantity and click `Add to Cart`.
5. Use the top-right `Cart` link to open:
   - `http://localhost:8081/cart.html`
6. On the cart page, you can:
   - add more items
   - remove items
   - create a new cart (`Start New Cart`)
   - refresh cart totals

## Seed Data (CSV)

- File: `src/main/resources/data/groceries.csv`
- Format:

```csv
name,price
Bananas,1.29
Milk,3.49
```

- To add more groceries, add rows to this CSV and restart the app.

## API

Base URL: `http://localhost:8081`

### List all items

```bash
curl http://localhost:8081/api/items
```

### Search items

```bash
curl "http://localhost:8081/api/items?search=milk"
```

### Create cart

```bash
curl -X POST http://localhost:8081/api/carts
```

Add item to cart:

```bash
curl -X POST http://localhost:8081/api/carts/1/items \
  -H "Content-Type: application/json" \
  -d "{\"itemId\":1,\"quantity\":2}"
```

### Get cart with total

```bash
curl http://localhost:8081/api/carts/1
```

### Remove item from cart

```bash
curl -X DELETE http://localhost:8081/api/carts/1/items/1
```