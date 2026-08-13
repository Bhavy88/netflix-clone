# Netflix Clone - MERN Stack

A full-stack Netflix clone built with standard MERN (MongoDB, Express, React, Node.js) technologies, Tailwind CSS, and TMDB API integration.

## Project Structure

```text
Netflix-Clone/
├── client/          # Frontend React + Vite application
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
├── server/          # Backend Node.js + Express API server
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── utils/
└── README.md
```

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, React Context API
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs
- **External Data:** TMDB (The Movie Database) API

## Setup Instructions
1. Copy `client/.env.example` to `client/.env`.
2. Copy `server/.env.example` to `server/.env` and add your OMDb API key as `OMDB_API_KEY`.
3. Optional: add `VITE_YOUTUBE_API_KEY` in `client/.env` to resolve trailers for search results that are not already in the curated trailer map.
4. Run the client from `client/` with `npm run dev` and the server from `server/` with `npm run dev`.
