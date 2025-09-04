# Shop Manager PWA

This is a modern, offline-first Progressive Web App (PWA) for managing shops, products, and billing. It is built with Next.js, Tailwind CSS, and Dexie.js for local database management.

## Features

- **Offline-First**: The application is designed to work completely offline. All data is stored locally in your browser's IndexedDB.
- **Comprehensive Inventory Management**: Track stock levels, set prices, and categorize products. The system supports barcode scanning for quick product lookup and management.
- **Purchase & Sales Tracking**: Seamlessly manage your entire stock lifecycle. Record purchases to automatically update inventory, and watch as stock is decremented in real-time with every sale.
- **Effortless GST Billing**: Generate professional, GST-compliant invoices and estimates with ease. The billing system is fast, intuitive, and supports barcode scanning to add items to a bill instantly.
- **Supplier Management**: Keep a directory of your suppliers and link them to your purchase orders, creating a clear and organized procurement history.
- **Expiry Date & Low-Stock Alerts**: For perishable goods, you can track expiry dates and receive timely notifications. The system also alerts you when any product falls below your defined low-stock threshold.
- **Insightful Dashboard & Reports**: A powerful dashboard visualizes key metrics like total sales, GST collected, and category-wise performance with attractive charts. You can also generate detailed sales and inventory reports.
- **Data Backup & Restore**: Export all your app data to a JSON file for backup and restore it when needed.
- **PWA**: Install the application on your mobile or desktop device for a native-like experience.
- **Dark Mode**: Switch between light and dark themes.


## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    ```

2.  **Navigate to the project directory:**
    ```bash
    cd <project-directory>
    ```

3.  **Install dependencies:**
    ```bash
    npm install
    ```

### Running the Development Server

To start the development server, run the following command:

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

### Building for Production

To create a production build, run:

```bash
npm run build
```

And to start the production server:

```bash
npm run start
```

## PWA (Progressive Web App)

This application is a PWA, which means you can install it on your device (desktop or mobile) for a more integrated experience. Look for an "Install" button in the address bar or app menu to add it to your home screen or desktop.
