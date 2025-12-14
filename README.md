# E-Commerce Store (Next.js + Firebase + Stripe)

This repository contains a **full-stack E-Commerce Store** built using **Next.js**, **Firebase**, and **Stripe**. The project is designed to be scalable, secure, and production-ready, featuring user authentication, product management, wishlist, cart functionality, and online payments.

The project is divided into **two separate Next.js applications**:

* **Admin Panel** – for managing products, orders, and users
* **E-Commerce Store** – customer-facing storefront with checkout and payments

---

## How to Set Up the Code

### Get the Source Code

Clone the repository using Git:

```
git clone https://github.com/Dawood-0007/ecom-store.git
```

Then navigate into the project directory:

```
cd ecom-store
```

---  

### Install Dependencies

Install dependencies for **both applications**:

#### Admin Panel

```
cd admin
npm install
```

#### E-Commerce Store

```
cd ecomstore
npm install
```

---

## Firebase Integration

Firebase is used for:

* Authentication
* Firestore Database

### Steps to Integrate Firebase

1. Go to **Firebase Console**
2. Create a new project
3. Enable:

   * Authentication (Email/Password & Google)
   * Firestore Database
   * Storage (optional for images)
4. Create a web app and copy Firebase config

Copy the creditentials in both panels given by firebase.

### Firebase Documentation

[https://firebase.google.com/docs](https://firebase.google.com/docs)

---

## Stripe Integration (E-Commerce Store Only)

Stripe is used for **secure online payments** in the E-Commerce Store.

### Steps to Integrate Stripe

1. Create a Stripe account
2. Get your **Publishable Key** and **Secret Key**
3. Add keys to environment variables:

```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_publishable_key
STRIPE_SECRET_KEY=your_secret_key
```

4. Install Stripe dependencies:

```
npm install stripe @stripe/stripe-js
```

### Stripe Documentation

[https://stripe.com/docs](https://stripe.com/docs)

---

## Contributions

Contributions are **highly welcome** 

If you want to contribute:

1. Fork the repository
2. Create a new branch
3. Make your changes
4. Submit a Pull Request

Feel free to improve UI, add features, fix bugs, or enhance performance.

---

## Support

If you find this project useful, consider giving it a ⭐ on GitHub!

 Repository: [https://github.com/Dawood-0007/ecom-store](https://github.com/Dawood-0007/ecom-store)

---

Happy Coding
