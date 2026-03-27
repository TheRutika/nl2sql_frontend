# Frontend Setup & Run Guide

This project uses React with Vite for lightning-fast HMR and building.

## 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- NPM (which comes with Node.js)

## 2. Installation
Open a terminal in this `nl2sql_frontend` directory and install the required dependencies:
```bash
npm install
```

## 3. Environment Variables
If your backend is running on a custom port or domain, you may need a `.env` file referencing the API base URL (e.g. `VITE_API_BASE_URL=http://localhost:8000`). If no custom backend port is used, the default configuration typically handles this.

## 4. Run the Development Server
```bash
npm run dev
```
Vite will instantly launch the local server. Open the `http://localhost:5173` link printed in your terminal to view the application!
