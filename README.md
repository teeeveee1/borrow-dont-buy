# Borrow, Don't Buy

Borrow, Don't Buy is a community-based platform that allows people to borrow and lend items instead of purchasing things they only need temporarily.

## Features

- User registration and login
- Browse available items
- Add and manage item listings
- View item details and images
- Borrowing history
- User profiles
- Notifications
- Admin dashboard

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT, bcryptjs
- **File Uploads:** Multer
- **Other:** dotenv, CORS

## Project Structure

```text
borrow-dont-buy/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
├── frontend/
│   ├── CSS/
│   ├── js/
│   └── HTML pages
├── .gitignore
├── package.json
└── package-lock.json
```

## Setup and Installation

### 1. Clone the repository

```bash
git clone https://github.com/teeeveee1/borrow-dont-buy.git
cd borrow-dont-buy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the placeholders with your own values.

### 4. Start the backend

```bash
cd backend
node server.js
```

### 5. Access the frontend

Open `frontend/index.html` in your browser.

## Purpose

The project aims to encourage community sharing and reuse by providing a platform where people can lend and borrow items rather than buying them unnecessarily.
