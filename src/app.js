const express = require('express');
const categoryRoutes = require('./routes/categoryRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const productRoutes = require('./routes/productRoutes');
const stockMovementRoutes = require('./routes/stockMovementRoutes');

const app = express();

app.use(express.json());

app.use('/categories', categoryRoutes);
app.use('/suppliers', supplierRoutes);
app.use('/products', productRoutes);
app.use('/stock-movements', stockMovementRoutes);

app.use((req, res, next) => {
  res.status(404).json({ error: "Endpoint not found." });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "An unexpected server error occurred." });
});

module.exports = app;
