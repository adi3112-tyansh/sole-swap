# 👟 SoleSwap - Hyped Sneaker Resale Marketplace

> **"Streetwear Meets Resale"** — A decentralized, peer-to-peer sneaker marketplace and resale exchange built for sneakerheads, collectors, and hypebeasts.

![SoleSwap Banner](https://images.unsplash.com/photo-1552346154-21d32810aba3?w=1200&auto=format&fit=crop&q=80)

---

## 📌 Project Overview
**SoleSwap** is a complete, college-level full-stack web application that solves the problem of friction, high platform fees, and counterfeit risks in sneaker trading. It allows users to:
1. **BUY** new and pre-owned authenticated sneakers with rich filters and instant checkout.
2. **SELL** sneakers with multi-angle imagery, condition rating, and live profit margin estimators.
3. **RESALE (Relist)** previously purchased pairs directly from their order history in one click, tracking purchase price vs resale price with real-time profit/loss analytics.

---

## 🚀 Tech Stack

| Layer | Technologies Used |
|---|---|
| **Front End** | Semantic HTML5, CSS3 (Custom Variables, Streetwear Dark/Light Theme, Glassmorphism, 3D CSS), Vanilla JavaScript (ES6+ Modules, SPA Hash Routing, Fetch API) |
| **Data Visuals** | [Chart.js](https://www.chartjs.org/) via CDN for interactive 6-month market price trends |
| **Icons & Typography** | FontAwesome 6, Google Fonts (*Bebas Neue*, *Space Grotesk*, *Poppins*) |
| **Back End** | Node.js, Express.js RESTful API |
| **Database** | SQLite via **`better-sqlite3`** (Zero external server setup, high concurrency WAL mode) |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) + Password Hashing (`bcryptjs`) |
| **File Uploads** | `multer` storing files in `/uploads` with external image URL fallbacks |
| **Configuration** | `dotenv` environment variables |

---

## ✨ Core Features

### 1. 🔐 Authentication & Profiles
- **User Registration & Login**: Hashed passwords via `bcryptjs`, tamper-proof JWT tokens stored in `localStorage`.
- **User Profile Dashboard**: View personal trading stats (Total Listings, Active Pairs, Purchases, Sales Count, Total Revenue).
- **1-Click Demo Login**: Pre-configured evaluator account to test the entire ecosystem with zero typing.

### 2. 🛍️ Buying & Market Browsing
- **Responsive Marketplace Grid**: 22+ seeded deadstock & vintage grails (Nike, Jordan, Yeezy, New Balance, Adidas, Puma).
- **Multi-Faceted Filtering**: Filter concurrently by **Brand**, **UK/US Size**, **Condition** (*New*, *Like New*, *Used*), **Category** (*Basketball*, *Lifestyle*, *Running*, *Limited*), and **Price Slider** (₹4,000 to ₹1,00,000).
- **Dynamic Search & Sorting**: Instant debounced search bar; sort by Newest, Price (Low-High / High-Low), and Popularity.
- **Product Detail Page**:
  - Multi-angle thumbnail gallery with live zoom.
  - Retail vs Resale price comparison.
  - Seller profile card and verified seller ratings.
  - **Chart.js Price Trend Mini-Chart** showing 6-month verified price movements.
  - Community reviews and 5-star rating submission modal.
- **Cart & Simulated Checkout**:
  - Persistent shopping bag with live badge updates.
  - Multi-step checkout with delivery address validation.
  - Simulated payment options: **UPI** (Google Pay / PhonePe / QR), **Credit/Debit Card**, and **Cash on Delivery**.
  - Animated order confirmation modal with unique order ID (e.g. `SS-2026-8841`).

### 3. 🏷️ Selling Sneakers
- **Sell Your Sneaker Form**: Title, brand selector, size, condition, asking price, retail purchase price, description, and image URL preview.
- **Real-Time Resale Margin Estimator**: Automatically calculates projected profit (`+₹4,500 (+25.2%)`) or discount as you type your price.
- **Listings Management**: Sellers can edit listings, mark items as sold, or remove them.

### 4. 🔄 Instant Resale Engine (*Core Innovation*)
- In **"My Purchases"**, every bought pair features an interactive **"Resell This Pair"** button.
- Pre-fills the sneaker's verified specifications (Title, Brand, Size, Colorway, Original Price Paid).
- Prominently displays:
  $$\text{Profit or Loss} = \text{Resale Price} - \text{Original Price Paid}$$
- Updates the order status to `Relisted` and injects a new active listing into the public marketplace.

### 5. 🎨 UI/UX & Streetwear Aesthetics
- **Dark Theme Default** with high-voltage **Electric Lime (`#ccff00`)** neon accents and light mode toggle.
- **Hero Section**: 3D floating sneaker graphic with neon shadow, animated glowing mesh background, and continuous ticker marquee.
- **Glassmorphic Cards**: `backdrop-filter: blur(12px)`, glowing hover borders, and image perspective tilts.
- **Micro-Interactions**: Skeleton loaders during network fetch, toast alerts (`showToast`), and accessible keyboard navigation.

---

## 📁 Folder Structure

```text
soleswap/
├── client/
│   ├── index.html              # Main Single Page Application shell
│   ├── css/
│   │   ├── variables.css       # CSS design tokens & Dark/Light mode variables
│   │   └── style.css           # Core styling, animations, responsive grid
│   ├── js/
│   │   ├── api.js              # Centralized Fetch API client wrapper
│   │   ├── theme.js            # Light/Dark mode state & localStorage persistence
│   │   ├── toast.js            # Floating notification toast system
│   │   ├── cart.js             # LocalStorage cart management & badge updates
│   │   ├── auth.js             # User session, JWT tokens, & nav auth state
│   │   └── app.js              # SPA router, views, Chart.js, checkout, resale
│   ├── pages/                  # Direct route fallback wrappers
│   │   ├── shop.html
│   │   ├── product.html
│   │   ├── cart.html
│   │   ├── checkout.html
│   │   ├── sell.html
│   │   ├── profile.html
│   │   ├── wishlist.html
│   │   ├── login.html
│   │   └── 404.html
│   └── assets/                 # Icons, fallbacks, and static assets
├── server/
│   ├── server.js               # Express application entry point & static server
│   ├── seed.js                 # Seeder script (22+ sneakers, reviews, price trends)
│   ├── db/
│   │   ├── database.js         # better-sqlite3 connection and schema initialization
│   │   └── soleswap.db         # SQLite persistent database file
│   ├── middleware/
│   │   ├── auth.js             # JWT bearer verification middleware
│   │   └── upload.js           # Multer disk storage and MIME validation
│   ├── controllers/
│   │   ├── authController.js   # Register, login, profile, user stats
│   │   ├── sneakerController.js# Querying, filtering, creating, updating, resale
│   │   ├── orderController.js  # Order placement, sales, purchase history
│   │   └── wishlistController.js# Add, check, and remove wishlist items
│   └── routes/
│       ├── authRoutes.js       # /api/auth endpoints
│       ├── sneakerRoutes.js    # /api/sneakers endpoints
│       ├── orderRoutes.js      # /api/orders endpoints
│       └── wishlistRoutes.js   # /api/wishlist endpoints
├── uploads/                    # User-uploaded sneaker images
├── .env.example                # Template environment variables
├── .env                        # Local environment configuration
├── package.json                # Project dependencies and npm scripts
└── README.md                   # Full documentation & viva presentation guide
```

---

## ⚡ Quick Start & Setup

### 1. Prerequisites
- **Node.js** (v18 or v20+ recommended)
- **npm** (comes with Node.js)

### 2. Installation
Clone or navigate to the project directory:
```bash
cd soleswap
npm install
```

### 3. Seed Database
Populate the database with 22 authentic sneakers, realistic 6-month price trends, ratings, and a demo purchase ready to resell:
```bash
npm run seed
```

### 4. Start the Application
```bash
npm start
```
The application will launch at:
👉 **`http://localhost:5001`** (or configured `PORT` in `.env`)

---

## 🔑 Demo Accounts for Viva / Testing

You can either click the **"⚡ Log In As Demo User"** button on the Login page or use these credentials:

| Email | Password | Role / Purpose |
|---|---|---|
| `demo@soleswap.com` | `password123` | **Buyer & Reseller** (Has 1 past purchase ready to test "Resell This Pair" immediately) |
| `alex@soleswap.com` | `password123` | **Verified OG Collector** (Owns Chicago 1s, Yeezys, AJ4 Military Black) |
| `marcus@soleswap.com` | `password123` | **Streetwear Stylist** (Owns Travis Scott Lows, Sambas, NB 550) |
| `priya@soleswap.com` | `password123` | **Deadstock Enthusiast** (Owns Panda Dunks, NB 9060, Air Force 1) |

---

## 📡 REST API Reference

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | No | Register new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | No | Log in and receive JWT token (`email`, `password`) |
| `GET` | `/api/auth/me` | **Yes** | Get current profile and aggregated trading stats |
| `PUT` | `/api/auth/profile` | **Yes** | Update user avatar, name, or bio |

### 👟 Sneakers (`/api/sneakers`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/api/sneakers` | No | Search, filter, and sort sneakers (supports `brand`, `size`, `condition`, `category`, `min_price`, `max_price`, `sort`, `search`) |
| `GET` | `/api/sneakers/:id` | No | Get sneaker details, reviews, and 6-month price history |
| `POST` | `/api/sneakers` | **Yes** | Create new sneaker listing (supports multipart image uploads & URL) |
| `PUT` | `/api/sneakers/:id` | **Yes** (Owner) | Update price, condition, or mark as sold |
| `DELETE` | `/api/sneakers/:id` | **Yes** (Owner) | Delete a listing |
| `POST` | `/api/sneakers/:id/resell` | **Yes** | **Resale Engine**: Relist previously purchased sneaker with new asking price |
| `POST` | `/api/sneakers/:id/reviews`| **Yes** | Submit a rating (1-5) and feedback comment |

### 📦 Orders (`/api/orders`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/api/orders` | **Yes** | Checkout & place simulated order (marks pair as sold) |
| `GET` | `/api/orders/mine` | **Yes** | Get buyer's purchase history (with Resell eligibility status) |
| `GET` | `/api/orders/sales`| **Yes** | Get seller's fulfilled sales and earnings |
| `GET` | `/api/orders/:id` | **Yes** | Get single order invoice details |

### ❤️ Wishlist (`/api/wishlist`)
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/api/wishlist` | **Yes** | Get user's saved sneakers |
| `POST` | `/api/wishlist` | **Yes** | Add sneaker to wishlist (`sneaker_id`) |
| `DELETE` | `/api/wishlist/:sneakerId` | **Yes** | Remove sneaker from wishlist |
| `GET` | `/api/wishlist/check/:sneakerId` | **Yes** | Check if sneaker is saved |

---

## 🎓 Viva Presentation Guide: "How It Works"

### 1. Architectural Flow
1. **Client Tier**: A lightweight Single-Page Application (SPA) driven by an event-based URL hash router (`#home`, `#shop`, `#product`, `#cart`, `#checkout`, `#profile`, `#resell`). It maintains client-side session state (`JWT`, `Cart`) inside `localStorage` and communicates asynchronously via modern `async/await` Fetch calls.
2. **Server Tier**: Node.js + Express REST API configured with decoupled MVC routing (Routes $\rightarrow$ Middleware $\rightarrow$ Controllers $\rightarrow$ SQLite Model). Express also statically serves compiled client assets.
3. **Database Tier**: `better-sqlite3` runs synchronously in-process with Write-Ahead Logging (`WAL`), providing instant sub-millisecond query responses with zero socket overhead.

### 2. The Resale Engine Explained
When a user purchases a sneaker, an immutable transaction record is written to the `orders` table and the sneaker is marked as `is_sold = 1`. Later, when the buyer visits **"My Purchases"**:
1. The client checks `is_resold === 0`.
2. Clicking **"Resell This Pair"** triggers `#resell?id=<order_id>`.
3. The server validates that the authenticated user genuinely purchased this pair.
4. The user sets their desired resale price.
5. The API atomically generates a new listing in `sneakers`, marks the prior order as `is_resold = 1`, and logs a new hop in `price_history` so the Chart.js visual reflects the market resale jump!

---

## 🗄️ Database ER Diagram (Entity-Relationship)

```mermaid
erDiagram
    USERS ||--o{ SNEAKERS : "lists for sale"
    USERS ||--o{ ORDERS : "places as buyer"
    USERS ||--o{ WISHLISTS : "saves"
    USERS ||--o{ REVIEWS : "writes"
    SNEAKERS ||--o{ ORDERS : "sold via"
    SNEAKERS ||--o{ WISHLISTS : "saved in"
    SNEAKERS ||--o{ REVIEWS : "rated by"
    SNEAKERS ||--o{ PRICE_HISTORY : "tracks price over time"

    USERS {
        int id PK
        string name
        string email UK
        string password
        string avatar
        string bio
        datetime created_at
    }

    SNEAKERS {
        int id PK
        string title
        string brand
        string model
        string colorway
        float size
        string condition
        string category
        float price
        float original_price
        text description
        string primary_image
        text images
        int seller_id FK
        int is_sold
        int views
        datetime created_at
    }

    ORDERS {
        int id PK
        string order_number UK
        int buyer_id FK
        int sneaker_id FK
        float price
        float shipping_fee
        float total_amount
        string shipping_name
        string shipping_address
        string shipping_city
        string shipping_pincode
        string shipping_phone
        string payment_method
        string payment_status
        string order_status
        int is_resold
        datetime created_at
    }

    WISHLISTS {
        int id PK
        int user_id FK
        int sneaker_id FK
        datetime created_at
    }

    REVIEWS {
        int id PK
        int sneaker_id FK
        int user_id FK
        int rating
        text comment
        datetime created_at
    }

    PRICE_HISTORY {
        int id PK
        int sneaker_id FK
        string record_date
        float price
    }
```

---

## 📸 Key Pages & User Flows

1. **Homepage (`#home`)**: 3D floating sneaker hero with neon drop shadows, running ticker marquee, "Trending Drops", "New Arrivals", and "Under ₹10,000 Steals".
2. **Shop / Catalog (`#shop`)**: Instant faceted filter sidebar (Brand, Size, Condition, Price slider, Search bar) with responsive product cards.
3. **Product Details (`#product?id=X`)**: Image gallery with angle selector, retail price comparison, seller rating card, and live Chart.js price trend.
4. **Resale Studio (`#resell?id=X`)**: Direct flip engine calculating projected profit/loss percentage in real-time.
5. **Checkout & Receipts (`#checkout`)**: Address form with simulated UPI QR code, Credit Card, and Cash on Delivery payments.
6. **Trader Profile (`#profile`)**: Tabbed portal managing active listings, sales revenue, and purchase flip history.

---

## 🛡️ License
Developed for educational, portfolio, and academic presentation purposes under the MIT License.
