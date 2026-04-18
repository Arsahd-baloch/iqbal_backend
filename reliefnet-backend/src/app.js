// app.js
const express = require("express");
const app = express();

app.use(express.json());

const authRoutes = require("./modules/auth/auth.routes");

app.use("/api/v1/auth", authRoutes);

module.exports = app;