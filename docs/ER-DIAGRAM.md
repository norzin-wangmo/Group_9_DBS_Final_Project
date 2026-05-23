# EasyBuy — Entity-Relationship Diagram (DBS module)

**Database:** PostgreSQL `easybuy_dbs`  
**Repository:** `Group_9_DBS_Module_SS2026` (separate from the WEB project)

This diagram follows your instructor’s feedback:

- **Notification** is received by **User** (not Category).
- **Wishlist** links **User** and **Product** (user saves product).
- **Order** links **User** (buyer) and **Product** (user places order; order is for product).
- **Message** links **User** (sends / receives) and **Product** (message is about product).
- **Foreign keys are not repeated** as attributes when relationships already show them.
- **Wishlist** and **Order** are part of the main system (not drawn separately).

---

## Main ER diagram (for submission)

Relationship lines show **how entities connect**. Attribute boxes list only **non-key business data** (no `userId`, `productId`, `buyerId`, etc.).

```mermaid
erDiagram
    USER ||--o{ PRODUCT : sells
    CATEGORY ||--o{ PRODUCT : classifies

    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ WISHLIST_ITEM : saves
    PRODUCT ||--o{ WISHLIST_ITEM : saved_in

    USER ||--o{ ORDER : places
    PRODUCT ||--o{ ORDER : ordered_for

    USER ||--o{ MESSAGE : sends
    USER ||--o{ MESSAGE : receives
    PRODUCT ||--o{ MESSAGE : about

    USER ||--o{ PAYMENT : makes
    USER ||--o{ UPLOAD_REQUEST : submits
    PRODUCT ||--o| UPLOAD_REQUEST : listed_via
    UPLOAD_REQUEST ||--o| PAYMENT : has_fee
    USER ||--o{ ADMIN_REVIEW : performs
    UPLOAD_REQUEST ||--o| ADMIN_REVIEW : reviewed_by

    PRODUCT ||--o{ PRODUCT_IMAGE : has

    USER {
        int id PK
        string name
        string email UK
        string password
        enum role
        datetime createdAt
        datetime updatedAt
    }

    CATEGORY {
        int id PK
        string name UK
        string slug UK
        string description
    }

    PRODUCT {
        int id PK
        string name
        string description
        float price
        int stock
        boolean isPublished
        string imageUrl
        datetime createdAt
        datetime updatedAt
    }

    PRODUCT_IMAGE {
        int id PK
        string url
        string altText
        boolean isPrimary
        int sortOrder
        datetime createdAt
    }

    NOTIFICATION {
        int id PK
        enum type
        string title
        string body
        boolean isRead
        string link
        datetime createdAt
    }

    WISHLIST_ITEM {
        int id PK
        datetime createdAt
    }

    ORDER {
        int id PK
        int quantity
        float totalAmount
        enum status
        datetime createdAt
        datetime updatedAt
    }

    MESSAGE {
        int id PK
        string content
        boolean isRead
        datetime createdAt
    }

    PAYMENT {
        int id PK
        float amount
        enum status
        string transactionId
        string reference UK
        datetime paidAt
        string proofImageUrl
        datetime verifiedAt
        datetime createdAt
    }

    UPLOAD_REQUEST {
        int id PK
        enum status
        string note
        datetime createdAt
        datetime updatedAt
    }

    ADMIN_REVIEW {
        int id PK
        enum decision
        string reason
        datetime createdAt
    }
```

---

## How to read the relationships (DBS)

| Relationship | Meaning |
|--------------|---------|
| **User receives Notification** | Each notification belongs to one user. Category is **not** involved. |
| **User saves Wishlist_Item** + **Product saved_in Wishlist_Item** | A user saves a product. One row = one user + one product (unique pair). |
| **User places Order** + **Product ordered_for Order** | Buyer places order; each order is for one product. |
| **User sends Message** / **User receives Message** | Two roles on Message (sender and receiver). |
| **Product about Message** | The message is **about** that product. |
| **User sells Product** | Seller lists products. |
| **Category classifies Product** | Optional category per product. |

---

## Implementation note (Prisma / SQL)

The database still uses foreign key columns (`userId`, `productId`, `buyerId`, …) for integrity. In the **ER diagram for DBS**, those are represented by **relationships**, not repeated in attribute lists.

Tables: `users`, `categories`, `products`, `product_images`, `notifications`, `wishlist_items`, `orders`, `messages`, `payments`, `upload_requests`, `admin_reviews`, `password_reset_tokens`.

Schema source: `prisma/schema.prisma` in **this** repository.

---

## Cardinality summary

| From | To | Cardinality | Label |
|------|-----|-------------|--------|
| User | Notification | 1 : N | receives |
| User | Wishlist_Item | 1 : N | saves |
| Product | Wishlist_Item | 1 : N | saved_in |
| User | Order | 1 : N | places |
| Product | Order | 1 : N | ordered_for |
| User | Message | 1 : N | sends |
| User | Message | 1 : N | receives |
| Product | Message | 1 : N | about |
| User | Product | 1 : N | sells |
| Category | Product | 1 : N | classifies |
