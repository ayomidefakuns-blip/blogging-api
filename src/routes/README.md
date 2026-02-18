# Blogging API

A simple blogging API built with Node.js, Express and MongoDB for my AltSchool Backend assignment.

## Features

- User signup and login
- Authentication using JWT (token stored in Authorization header)
- Users can create blog posts
- Blog posts have `draft` and `published` states
- Only published blogs are visible publicly
- Only the owner of a blog can update it
- Reading time is automatically calculated from the blog body
- Read count increases each time a blog is fetched by ID
- Pagination and filtering for listing blogs
- Logged in user can get a list of their own blogs

## Tech Stack

- Node.js
- Express
- MongoDB / Mongoose
- JWT for authentication
- bcrypt for password hashing
- dotenv for environment variables

## Getting Started

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd blogging-api