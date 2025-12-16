# Shop Manager PWA: Official Documentation

## 1. Project Overview

Shop Manager is a modern, offline-first Progressive Web App (PWA) designed as an all-in-one solution for small to medium-sized retail businesses. It provides a complete suite of tools to manage your shop's operations efficiently, from inventory and billing to supplier and purchase management. The application is built to be fast, reliable, and easy to use, with a key focus on working seamlessly even without an internet connection.

---

## 2. Core Features

The application is packed with features to streamline retail management:

-   **Dashboard**: A powerful overview of your business health, visualizing key metrics like total sales, GST collected, average bill value, and top-performing products.
-   **Comprehensive Inventory Management**: Easily add, edit, and track products. The system supports barcode scanning (via simulation), stock quantity tracking, pricing, GST rates, and categorization. It also provides timely alerts for low stock and soon-to-expire products.
-   **Effortless GST Billing**: Generate professional, GST-compliant invoices, estimates, and quotations. The intuitive interface allows for quick item entry, customer information management, and automatic calculations of taxes and totals.
-   **Purchase Order Management**: Track incoming stock by creating and managing purchase orders. This system automatically updates your product inventory upon receiving goods.
-   **Supplier Directory**: Maintain a database of your suppliers, including contact information and addresses, and link them to purchase orders for clear procurement history.
-   **Insightful Reports**: Generate detailed reports on sales, inventory, and product performance. The reports are visualized with charts and can be exported to CSV format for further analysis.
-   **Offline-First Functionality**: The application is built using a local-first architecture with Dexie.js (IndexedDB). It works flawlessly without an internet connection, and all data remains on your device.
-   **Complete Data Management**: Secure your data with a simple one-click "Export All Data" feature that saves a full backup of your application state. You can restore from this backup using the "Import Data" feature.
-   **PWA & Modern UI**: Install the application on your mobile or desktop device for a native-like experience. The user interface is clean, modern, fully responsive, and includes both light and dark themes.

---

## 3. Screen Descriptions & UI Design

The application is organized into several key screens, accessible via the main navigation.

-   #### Dashboard
    -   **File**: `src/app/(app)/dashboard/page.tsx`
    -   **Description**: This is the landing page after logging in. It features several Key Performance Indicator (KPI) cards that display total sales, average bill value, total tax collected, and low-stock item counts over the last 30 days. It also includes an area chart for daily sales trends and a pie chart for top-selling products.

-   #### Inventory (Products)
    -   **File**: `src/app/(app)/products/page.tsx`
    -   **Description**: This screen lists all products in the current shop. It includes robust search functionality (by name, SKU, or barcode), pagination, and options to **Add, Edit, and Delete** products. Users can also **Import** and **Export** product data via CSV files. A modal form is used for adding and editing products.

-   #### Billing
    -   **File**: `src/app/(app)/billing/page.tsx`
    -   **Description**: This is the primary screen for creating new bills, estimates, or quotations. It features a multi-column table for adding items, fields for customer details, and a real-time summary of totals. It also includes a **barcode scanner** simulation to quickly add products.
    -   **All Bills**: (`src/app/(app)/billing/list/page.tsx`) A tab that shows a paginated list of all previously created bills. It offers search functionality and actions to **View, Edit, or Delete** each bill.
    -   **Bill Details**: (`src/app/(app)/billing/[id]/page.tsx`) A detailed, printable view of a single invoice. It includes options to **Print**, **Download as PDF**, or **Share**.
    -   **Edit Bill**: (`src/app/(app)/billing/[id]/edit/page.tsx`) A form, pre-filled with an existing bill's data, allowing for modifications.

-   #### Purchases
    -   **File**: `src/app/(app)/purchases/page.tsx`
    -   **Description**: This page lists all purchase orders. Users can create a new purchase order, which automatically updates the stock levels of the corresponding products in the inventory.
    -   **New Purchase**: (`src/app/(app)/purchases/new/page.tsx`) A form for creating a new purchase order, linking it to a supplier, and adding products received.

-   #### Suppliers
    -   **File**: `src/app/(app)/suppliers/page.tsx`
    -   **Description**: A simple CRM for managing supplier information. It provides a table view of all suppliers with options to **Add, Edit, or Delete** entries.

-   #### Reports
    -   **File**: `src/app/(app)/reports/page.tsx`
    -   **Description**: This screen provides more in-depth analytics. It features KPI cards and charts showing sales by product category and a table of top-performing products by revenue. It also includes buttons to **Export Sales** and **Export Inventory** reports to CSV.

-   #### Settings
    -   **File**: `src/app/(app)/settings/page.tsx`
    -   **Description**: A centralized page for configuring the application. It includes sections for:
        -   **General**: Set currency, low-stock thresholds, and expiry warnings.
        -   **Company Information**: Edit details that appear on invoices.
        -   **Appearance**: Switch between light and dark modes.
        -   **Invoice Customization**: Upload a company logo and see a live preview of the invoice design.
        -   **Data Management**: Buttons to import and export all application data for backup and restore purposes.

---

## 4. Data Models (Schemas)

The application's data is structured using Zod schemas, which define the shape of the data stored in the local IndexedDB database.

-   **Shop**: Represents a physical or virtual store.
    -   `id`, `name`, `address`, `phone`

-   **Product**: Represents an item in the inventory.
    -   `id`, `shopId`, `name`, `price`, `quantity`, `category`, `sku`, `barcode`, `hsnSac`, `gstPercentage`, `expiryDate`

-   **Bill**: Represents a sales invoice or estimate.
    -   `id`, `displayId`, `shopId`, `customerName`, `dateISO`, `subtotal`, `discount`, `tax`, `total`, `roundOff`

-   **BillItem**: Represents a single line item within a `Bill`.
    -   `id`, `billId`, `productId`, `name`, `qty`, `price`, `taxableAmount`, `cgstAmount`, `sgstAmount`, `lineTotal`

-   **Supplier**: Represents a product supplier.
    -   `id`, `name`, `contactName`, `phone`, `email`, `address`

-   **Purchase**: Represents a purchase order made to a supplier.
    -   `id`, `displayId`, `shopId`, `supplierId`, `dateISO`, `total`

-   **PurchaseItem**: Represents a single line item within a `Purchase`.
    -   `id`, `purchaseId`, `productId`, `name`, `qty`, `price`, `lineTotal`

-   **AppSettings**: A singleton object for storing global application settings.
    -   `id: 'app'`, `theme`, `currency`, `companyName`, `invoiceLogo`, etc.

---

## 5. Technical Stack

-   **Framework**: Next.js (App Router) with React and TypeScript
-   **Styling**: Tailwind CSS with shadcn/ui components for a modern, responsive UI.
-   **Local Database**: Dexie.js, a wrapper around IndexedDB for robust, offline-first data storage.
-   **State Management**: Zustand for simple, global state management (e.g., the current shop).
-   **Charting**: Recharts for creating beautiful and responsive data visualizations.
-   **Form Handling**: React Hook Form with Zod for type-safe form validation.

---

## 6. Getting Started

Follow these instructions to run the project locally.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18 or newer)
-   [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Installation

1.  **Clone the repository.**
2.  **Navigate to the project directory.**
3.  **Install dependencies:** `npm install`

### Running the Development Server

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) in your browser to see the result.
