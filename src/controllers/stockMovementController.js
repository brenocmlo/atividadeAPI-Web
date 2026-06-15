const prisma = require('../prisma');

const listStockMovements = async (req, res) => {
  try {
    const movements = await prisma.stockMovement.findMany({
      include: {
        product: true
      }
    });
    return res.status(200).json(movements);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const getStockMovementById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid stock movement ID." });
    }

    const movement = await prisma.stockMovement.findUnique({
      where: { id },
      include: {
        product: true
      }
    });

    if (!movement) {
      return res.status(404).json({ error: "Stock movement not found." });
    }

    return res.status(200).json(movement);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const getStockMovementsByProduct = async (req, res) => {
  try {
    const productId = parseInt(req.params.productId, 10);
    if (isNaN(productId)) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const productExists = await prisma.product.findUnique({
      where: { id: productId }
    });
    if (!productExists) {
      return res.status(404).json({ error: "Product not found." });
    }

    const movements = await prisma.stockMovement.findMany({
      where: { productId },
      include: {
        product: true
      }
    });

    return res.status(200).json(movements);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const createStockMovement = async (req, res) => {
  try {
    const { type, quantity, notes, productId } = req.body;

    if (!type || (type !== 'IN' && type !== 'OUT')) {
      return res.status(400).json({ error: "Movement type is required and must be either 'IN' or 'OUT'." });
    }
    if (quantity === undefined || quantity === null) {
      return res.status(400).json({ error: "Quantity is required." });
    }
    const parsedQty = parseInt(quantity, 10);
    if (isNaN(parsedQty) || parsedQty <= 0) {
      return res.status(400).json({ error: "Quantity must be an integer greater than zero." });
    }
    if (productId === undefined || productId === null) {
      return res.status(400).json({ error: "ProductId is required." });
    }
    const prodId = parseInt(productId, 10);
    if (isNaN(prodId)) {
      return res.status(400).json({ error: "ProductId must be an integer." });
    }

    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: prodId }
      });

      if (!product) {
        throw new Error("Product not found");
      }

      let newStock = product.currentStock;

      if (type === 'IN') {
        newStock += parsedQty;
      } else if (type === 'OUT') {
        if (product.currentStock < parsedQty) {
          throw new Error("Insufficient stock");
        }
        newStock -= parsedQty;
      }

      await tx.product.update({
        where: { id: prodId },
        data: { currentStock: newStock }
      });

      const movement = await tx.stockMovement.create({
        data: {
          type,
          quantity: parsedQty,
          notes: notes ? notes.trim() : null,
          productId: prodId
        },
        include: {
          product: true
        }
      });

      return movement;
    });

    return res.status(201).json(result);

  } catch (error) {
    if (error.message === "Product not found") {
      return res.status(404).json({ error: "Product not found." });
    }
    if (error.message === "Insufficient stock") {
      return res.status(400).json({ error: "Insufficient stock." });
    }
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  listStockMovements,
  getStockMovementById,
  getStockMovementsByProduct,
  createStockMovement
};
