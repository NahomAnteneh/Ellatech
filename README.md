# NestJS User, Product, and Transaction Management Service

A NestJS REST API service for managing users, products, and transaction history with PostgreSQL and TypeORM.

## Features

- User management (create users)
- Product management (create products, adjust inventory)
- Transaction history tracking
- PostgreSQL database with TypeORM
- Docker Compose setup for local development
- DTO validation with class-validator
- TypeORM migrations

## Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development without Docker)
- npm or yarn

## Quick Start with Docker Compose

1. Clone the repository:
```bash
git clone <repository-url>
cd Ellatech
```

2. Copy the example environment file and adjust values as needed:
```bash
cp .env.example .env
```

3. Update the `.env` file if you need to override the defaults (values shown below are the safe local defaults):
```bash
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=transaction_db
PORT=3000
NODE_ENV=development
```

3. Build and start the services:
```bash
docker-compose up --build
```

The API will be available at `http://localhost:3000` and PostgreSQL at `localhost:5432`.

4. Run migrations (if not automatically run):
```bash
docker-compose exec api npm run migration:run
```

## Local Development (without Docker)

1. Install dependencies:
```bash
npm install
```

2. Start PostgreSQL (ensure it's running locally or use Docker for DB only):
```bash
docker-compose up postgres -d
```

3. Create `.env` file with database credentials (see above)

4. Run migrations:
```bash
npm run migration:run
```

5. Start the development server:
```bash
npm run start:dev
```

## API Documentation

### Base URL
```
http://localhost:3000
```

### Endpoints

#### POST /users
Create a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com"
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Validation:**
- `name`: Required, string, max 255 characters
- `email`: Required, valid email format, max 255 characters, unique

---

#### POST /products
Create a new product.

**Request Body:**
```json
{
  "name": "Laptop",
  "description": "High-performance laptop",
  "quantity": 10,
  "price": 999.99
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "name": "Laptop",
  "description": "High-performance laptop",
  "quantity": 10,
  "price": "999.99",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Validation:**
- `name`: Required, string, max 255 characters
- `description`: Optional, string
- `quantity`: Required, number, minimum 0
- `price`: Required, number, minimum 0

---

#### PUT /products/adjust
Adjust product quantity and create a transaction record.

**Request Body:**
```json
{
  "id": "product-uuid",
  "quantity": -5,
  "userId": "user-uuid"
}
```

**Response:** `200 OK`
```json
{
  "product": {
    "id": "product-uuid",
    "name": "Laptop",
    "quantity": 5
  },
  "transaction": {
    "id": "transaction-uuid",
    "quantity": -5,
    "type": "OUT",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Validation:**
- `id`: Required, valid UUID
- `quantity`: Required, number (positive for IN, negative for OUT)
- `userId`: Optional, valid UUID

**Notes:**
- Quantity can be positive (stock IN) or negative (stock OUT)
- Transaction type is automatically set based on quantity sign
- Returns 400 Bad Request if adjustment would result in negative stock
- Returns 404 Not Found if product doesn't exist

---

#### GET /status/:productId
Get product status and availability.

**Response:** `200 OK`
```json
{
  "id": "product-uuid",
  "name": "Laptop",
  "quantity": 5,
  "available": true
}
```

**Error Response:** `404 Not Found`
```json
{
  "statusCode": 404,
  "message": "Product with ID {productId} not found"
}
```

---

#### GET /transactions
Get all transactions.

**Response:** `200 OK`
```json
[
  {
    "id": "transaction-uuid",
    "userId": "user-uuid",
    "productId": "product-uuid",
    "quantity": -5,
    "type": "OUT",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "user": {
      "id": "user-uuid",
      "name": "John Doe",
      "email": "john.doe@example.com"
    },
    "product": {
      "id": "product-uuid",
      "name": "Laptop"
    }
  }
]
```

**Notes:**
- Transactions are ordered by creation date (newest first)
- User and product relations are included in the response
- `userId` can be null if no user was associated with the transaction

---

## Database Migrations

### Run migrations
```bash
npm run migration:run
```

### Revert last migration
```bash
npm run migration:revert
```

### Generate new migration
```bash
npm run migration:generate src/migrations/MigrationName
```

## Testing

### Manual Testing with cURL

1. Create a user:
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com"}'
```

2. Create a product:
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","description":"High-performance laptop","quantity":10,"price":999.99}'
```

3. Adjust product quantity:
```bash
curl -X PUT http://localhost:3000/products/adjust \
  -H "Content-Type: application/json" \
  -d '{"id":"<product-id>","quantity":-5,"userId":"<user-id>"}'
```

4. Get product status:
```bash
curl http://localhost:3000/status/<product-id>
```

5. Get all transactions:
```bash
curl http://localhost:3000/transactions
```

## Project Structure

```
src/
├── entities/          # TypeORM entities
│   ├── user.entity.ts
│   ├── product.entity.ts
│   └── transaction.entity.ts
├── users/            # Users module
│   ├── dto/
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── products/          # Products module
│   ├── dto/
│   ├── products.controller.ts
│   ├── products.service.ts
│   └── products.module.ts
├── transactions/      # Transactions module
│   ├── dto/
│   ├── transactions.controller.ts
│   ├── transactions.service.ts
│   └── transactions.module.ts
├── config/           # Configuration files
│   └── typeorm.config.ts
├── migrations/       # Database migrations
├── app.module.ts    # Root module
└── main.ts          # Application entry point
```

## Assumptions and Trade-offs

### Assumptions

1. **PUT /products/adjust**: The endpoint accepts product ID in the request body along with quantity adjustment. The transaction is automatically created when adjusting product quantity.

2. **Transaction Model**: 
   - Records quantity change (positive for IN, negative for OUT)
   - Transaction type (IN/OUT) is automatically determined by quantity sign
   - User association is optional (userId can be null)

3. **GET /status/:productId**: Returns basic product status including current quantity and availability boolean.

4. **GET /transactions**: Returns all transactions without pagination (can be extended later).

5. **User Model**: Basic fields (name, email) with email uniqueness constraint.

6. **Product Model**: Includes name, description, quantity (stock), and price.

### Trade-offs

1. **Validation**: Using basic class-validator decorators. Can be extended with custom validators for more complex business rules.

2. **Error Handling**: Simple exception-based error handling. Can be enhanced with global exception filters for consistent error responses.

3. **Pagination**: GET /transactions doesn't include pagination. Can be added later with query parameters.

4. **Authentication/Authorization**: Not implemented. Can be added as an enhancement using JWT or other auth strategies.

5. **Transaction Isolation**: Product adjustment uses database transactions to ensure data consistency, but doesn't implement optimistic locking for concurrent updates.

6. **Database Synchronization**: `synchronize: false` in TypeORM config to use migrations only. This is safer for production but requires manual migration management.

7. **Docker Setup**: The docker-compose setup runs migrations automatically on container start. In production, migrations should be run separately.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USERNAME` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_NAME` | Database name | `transaction_db` |
| `PORT` | API server port | `3000` |
| `NODE_ENV` | Environment | `development` |

## License

MIT

