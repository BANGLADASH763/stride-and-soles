# Sole Haven

Build a Modern Shoe E-Commerce Website (2026)

Create a clean, modern, responsive shoe e-commerce website for a footwear brand. The design should be professional, minimal, and conversion-focused. Avoid hype marketing language. Do not use gradients, glassmorphism, excessive animations, or flashy effects. The website should feel trustworthy, premium, and easy to navigate.

Design Requirements

Color Palette

Primary Red: #D62828

Primary Blue: #1D4ED8

WhiteSmoke: #F5F5F5

White: #FFFFFF

Dark Text: #1F2937

Design Rules

No gradients

No emojis

Clean typography

Spacious layout

Mobile-first responsive design

Fast loading

Accessibility compliant

Modern 2026 e-commerce standards

Subtle hover effects only

Soft shadows where necessary

Rounded corners (8px–12px)

Consistent spacing system

Website Structure

1. Header / Navigation

Include:

Logo (text logo placeholder)

Home

Shop

Men

Women

New Arrivals

About Us

Outlets

Contact

Search Bar

Wishlist Icon

Cart Icon

User Account/Login

Sticky navigation on scroll.

2. Hero Section

Large clean hero banner featuring premium shoe imagery.

Content:

Headline:
"Quality Footwear for Every Step"

Subheadline:
"Discover comfortable, durable, and stylish shoes designed for everyday life."

Buttons:

Shop Now

View Collection

Include product showcase image on the right.

3. Featured Categories

Display category cards:

Running Shoes

Casual Shoes

Formal Shoes

Sports Shoes

Sneakers

Limited Edition

Each card should contain:

Image

Category Name

Shop Category Button

4. Product Slider / Featured Products

Create a horizontal product carousel.

Each product card should contain:

Product Image

Product Name

Price

Available Sizes

Color Variants

Rating

Add to Cart Button

Quick View Button

Wishlist Button

Carousel should support:

Desktop scrolling

Mobile swipe gestures

5. New Arrivals Section

Grid layout displaying latest products.

Features:

Product badge

Price

Size options

Stock status

Add to Cart

6. Best Sellers Section

Display popular products in a clean card layout.

Include:

Customer ratings

Number of reviews

Quick add to cart

7. Why Choose Us

Four feature cards:

Quality Materials

Fast Delivery

Secure Payments

Easy Returns

Simple icon support.

8. About Us Section

Content layout:

Left:

Brand image

Right:

Company story

Mission

Values

Sample tone:
"We provide high-quality footwear designed to combine comfort, durability, and modern style for customers across different lifestyles."

9. Store Outlets Section

Display physical outlet locations.

Each outlet card should contain:

Outlet Name

Address

Phone Number

Opening Hours

View on Map Button

Add embedded Google Maps support.

10. Customer Reviews

Display testimonials with:

Customer image

Name

Rating

Review text

Carousel layout preferred.

11. Newsletter Subscription

Simple section:

Headline:
"Stay Updated"

Input:

Email Address

Button:

Subscribe

Store subscribers in Supabase.

12. Contact Section

Include:

Contact Form

Email

Phone Number

Business Address

Fields:

Full Name

Email

Subject

Message

Submit data to Supabase.

13. Footer

Include:

Columns:

Company

About

Careers

Blog

Shop

Men

Women

New Arrivals

Best Sellers

Support

Contact

FAQ

Returns Policy

Shipping Policy

Legal

Privacy Policy

Terms & Conditions

Social Media Links

Copyright notice.

E-Commerce Features

Implement:

Product search

Product filtering

Category filtering

Size filtering

Color filtering

Price filtering

Sorting options

Wishlist

Shopping cart

Checkout page

Order history

User profiles

Product reviews

Related products

Recently viewed products

Stock management

Coupon system

Supabase Integration

Use Supabase as the backend.

Authentication

Implement:

Email/Password Login

Registration

Password Reset

User Profiles

Database Tables

products

id

name

description

category

price

stock

images

sizes

colors

rating

created_at

users

id

full_name

email

phone

created_at

orders

id

user_id

order_number

total_amount

order_status

payment_status

shipping_address

created_at

order_items

id

order_id

product_id

quantity

selected_size

selected_color

unit_price

cart

id

user_id

product_id

quantity

wishlist

id

user_id

product_id

reviews

id

user_id

product_id

rating

review_text

created_at

outlets

id

outlet_name

address

phone

opening_hours

map_url

newsletter_subscribers

id

email

subscribed_at

contact_messages

id

full_name

email

subject

message

created_at

Order Management

Connect all orders directly to Supabase.

Requirements:

Save every checkout to the orders table

Save ordered products to order_items

Generate unique order numbers

Display order history for logged-in users

Admin dashboard for managing orders

Update order status:

Pending

Processing

Shipped

Delivered

Cancelled

Admin Dashboard

Create an admin panel with:

Product Management

Inventory Management

Order Management

Customer Management

Outlet Management

Review Moderation

Newsletter Subscribers

Analytics Overview

Metrics:

Revenue

Orders

Customers

Best Selling Products

Inventory Status

Technical Requirements

React

TypeScript

Tailwind CSS

Supabase

Responsive Design

SEO Optimized

Accessibility Optimized

Fast Performance

Lazy Loading Images

Clean Component Structure

Production Ready Code

Generate all pages, components, database integration, authentication flow, admin dashboard, cart functionality, checkout flow, and Supabase integration in a complete production-ready architecture.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a91a23d2-2989-493c-8d9c-8261c01e2da0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
