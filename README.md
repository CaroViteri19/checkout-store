# Checkout Store

Tienda sencilla para comprar un producto con tarjeta de crédito usando el ambiente sandbox de un proveedor de pagos.

- **Frontend:** React + Redux Toolkit (Vite). Diseño pensado primero para celular.
- **Backend:** NestJS + TypeORM + PostgreSQL, organizado con arquitectura hexagonal (puertos y adaptadores).
- **Pruebas:** Jest en ambos proyectos.

## Flujo de la app

1. **Productos:** lista de productos con precio, descripción y unidades disponibles.
2. **Tarjeta y entrega:** al tocar "Pagar con tarjeta de crédito" se abre un modal con los datos de la tarjeta (detecta VISA o MasterCard) y la dirección de entrega.
3. **Resumen:** un backdrop muestra el valor del producto, la tarifa base, el envío y el total.
4. **Resultado:** al pagar, el backend crea la transacción en `PENDING`, la envía al proveedor y la app consulta el estado hasta que quede aprobada o rechazada.
5. **Productos:** se vuelve a la tienda con el stock actualizado.

Si el usuario recarga la página, la app recupera el paso en el que iba (se guarda en `localStorage`).

## Estructura

```
checkout-store/
├── backend/
│   ├── src/
│   │   ├── domain/            # Modelos, tarifas y puertos (interfaces)
│   │   ├── application/       # Casos de uso
│   │   ├── infrastructure/
│   │   │   ├── database/      # Entidades, repositorios TypeORM y datos semilla
│   │   │   ├── payment/       # Adaptador HTTP del proveedor de pagos
│   │   │   └── http/          # Controladores y DTOs
│   │   └── shared/result.ts   # ok / fail para los casos de uso
│   └── test/
├── frontend/
│   ├── src/
│   │   ├── api/               # Llamadas al backend y al proveedor (token de tarjeta)
│   │   ├── store/             # Redux: products, checkout y guardado en localStorage
│   │   ├── components/        # Pantallas
│   │   └── utils/             # Validaciones de tarjeta y formato de dinero
│   └── test/
├── docker-compose.yml         # PostgreSQL local
└── postman_collection.json
```

### Arquitectura del backend

- **Dominio:** modelos (`Product`, `Customer`, `Transaction`, `Delivery`) y puertos (`ProductRepository`, `PaymentGateway`, etc.). No depende de la base de datos ni de HTTP.
- **Aplicación:** casos de uso. Cada uno devuelve un `Result` (`ok` o `fail`): si un paso falla, se corta el camino y se devuelve el error (Railway Oriented Programming).
- **Infraestructura:** adaptadores que implementan los puertos (TypeORM y el cliente HTTP del proveedor) y los controladores, que solo convierten el `Result` en respuesta HTTP.

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/products` | Lista los productos con su stock |
| GET | `/products/:id` | Detalle de un producto |
| POST | `/transactions` | Crea la transacción en `PENDING` y la envía al proveedor |
| GET | `/transactions/:id` | Estado de la transacción (si sigue en `PENDING`, consulta al proveedor) |
| GET | `/transactions/:id/delivery` | Entrega asociada a la transacción |
| GET | `/customers/:id` | Datos de un cliente |
| GET | `/deliveries/:id` | Datos de una entrega |

La colección de Postman está en [`postman_collection.json`](postman_collection.json).

Ejemplo de `POST /transactions`:

```json
{
  "productId": 1,
  "quantity": 1,
  "customer": { "fullName": "Ana Pérez", "email": "ana@mail.com", "phone": "3001234567" },
  "delivery": { "address": "Calle 1 # 2-3", "city": "Bogotá" },
  "cardToken": "tok_stagtest_...",
  "installments": 1
}
```

Respuestas de error:

| Código | Cuándo |
|--------|--------|
| 400 | Datos inválidos o campos que no existen |
| 404 | El producto, transacción, cliente o entrega no existe |
| 409 | No hay unidades suficientes |

### Qué pasa al pagar

1. Se valida que el producto exista y tenga stock.
2. Se guarda el cliente (si el correo ya existe, se actualiza) y se crea la transacción en `PENDING` con un número de referencia.
3. Se registra la entrega en `PENDING`.
4. Se envía el pago al proveedor con la firma de integridad.
5. Cuando el proveedor da el resultado final:
   - **Aprobada:** se descuenta el stock y la entrega pasa a `ASSIGNED`.
   - **Rechazada / error:** el stock no cambia y la entrega pasa a `CANCELLED`.

## Modelo de datos

```
products                      customers
--------                      ---------
id           int  PK          id         uuid PK
name         varchar          full_name  varchar
description  varchar          email      varchar UNIQUE
price        int              phone      varchar
stock        int
image_url    varchar

transactions                          deliveries
------------                          ----------
id              uuid PK               id              uuid PK
reference       varchar UNIQUE        transaction_id  uuid  -> transactions.id
product_id      int  -> products.id   customer_id     uuid  -> customers.id
customer_id     uuid -> customers.id  product_id      int   -> products.id
quantity        int                   quantity        int
product_amount  int                   address         varchar
base_fee        int                   city            varchar
delivery_fee    int                   status          PENDING | ASSIGNED | CANCELLED
total           int
status          PENDING | APPROVED | DECLINED | VOIDED | ERROR
external_id     varchar (id en el proveedor)
created_at      timestamp
```

Los valores están en pesos colombianos. Al iniciar, si la tabla `products` está vacía se cargan 4 productos de prueba.

## Seguridad

- El número de tarjeta y el CVC **nunca llegan al backend**: el frontend los envía directo al proveedor y solo recibe un token.
- En `localStorage` solo se guarda el token, la franquicia y los últimos 4 dígitos; el token se borra después de pagar.
- Las llaves del proveedor están en variables de entorno, no en el código.
- `helmet` agrega las cabeceras de seguridad, CORS solo permite el dominio del frontend y el `ValidationPipe` rechaza campos que no existen.
- Los ids de clientes, transacciones y entregas son UUID para que no se puedan adivinar.

## Cómo correrlo en local

Requisitos: Node 22+ y Docker.

```bash
# 1. Base de datos
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env    # completar las llaves sandbox
npm install
npm run start:dev       # http://localhost:3000

# 3. Frontend
cd frontend
cp .env.example .env    # completar la URL sandbox y la llave pública
npm install
npm run dev             # http://localhost:5173
```

Tarjetas de prueba del sandbox:

| Número | Resultado |
|--------|-----------|
| 4242 4242 4242 4242 | Aprobada |
| 4111 1111 1111 1111 | Rechazada |

Cualquier CVC de 3 dígitos y una fecha futura.

## Pruebas

```bash
cd backend && npm run test:cov
cd frontend && npm run test:cov
```

### Resultados

**Backend** — 46 pruebas

| Statements | Branches | Functions | Lines |
|-----------|----------|-----------|-------|
| 99.08% | 100% | 95% | 98.96% |

**Frontend** — 47 pruebas

| Statements | Branches | Functions | Lines |
|-----------|----------|-----------|-------|
| 100% | 100% | 100% | 100% |

## Despliegue en AWS

- **Base de datos:** Amazon RDS PostgreSQL (capa gratuita). Usar `DB_SSL=true`.
- **Backend:** construir la imagen con `backend/Dockerfile`, subirla a Amazon ECR y correrla en AWS App Runner (da HTTPS automático). Configurar las mismas variables de `.env.example`.
- **Frontend:** `npm run build` con `API_URL` apuntando al backend, subir `dist/` a un bucket S3 y publicarlo con CloudFront (HTTPS).

| | URL |
|---|---|
| Frontend | _pendiente_ |
| Backend | _pendiente_ |
