const prisma = require('../prisma');

const listProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        supplier: true
      }
    });
    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        supplier: true
      }
    });

    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, description, unity, currentStock, minimunStock, categoryId, supplierId } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ error: "Product name is required." });
    }
    if (!unity || unity.trim() === "") {
      return res.status(400).json({ error: "Product unity is required (e.g. un, kg, L)." });
    }
    if (categoryId === undefined || categoryId === null) {
      return res.status(400).json({ error: "CategoryId is required." });
    }
    if (supplierId === undefined || supplierId === null) {
      return res.status(400).json({ error: "SupplierId is required." });
    }

    const catId = parseInt(categoryId, 10);
    const supId = parseInt(supplierId, 10);

    if (isNaN(catId)) {
      return res.status(400).json({ error: "CategoryId must be an integer." });
    }
    if (isNaN(supId)) {
      return res.status(400).json({ error: "SupplierId must be an integer." });
    }

    // Verify Category exists
    const category = await prisma.category.findUnique({ where: { id: catId } });
    if (!category) {
      return res.status(404).json({ error: "Category not found." });
    }

    // Verify Supplier exists
    const supplier = await prisma.supplier.findUnique({ where: { id: supId } });
    if (!supplier) {
      return res.status(404).json({ error: "Supplier not found." });
    }

    // Default stock values
    const parsedCurrentStock = currentStock !== undefined ? parseInt(currentStock, 10) : 0;
    const parsedMinStock = minimunStock !== undefined ? parseInt(minimunStock, 10) : 0;

    if (isNaN(parsedCurrentStock) || parsedCurrentStock < 0) {
      return res.status(400).json({ error: "currentStock must be a non-negative integer." });
    }
    if (isNaN(parsedMinStock) || parsedMinStock < 0) {
      return res.status(400).json({ error: "minimunStock must be a non-negative integer." });
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description ? description.trim() : null,
        unity: unity.trim(),
        currentStock: parsedCurrentStock,
        minimunStock: parsedMinStock,
        categoryId: catId,
        supplierId: supId
      },
      include: {
        category: true,
        supplier: true
      }
    });

    return res.status(201).json(product);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const { name, description, unity, currentStock, minimunStock, categoryId, supplierId } = req.body;

    const productExists = await prisma.product.findUnique({ where: { id } });
    if (!productExists) {
      return res.status(404).json({ error: "Product not found." });
    }

    const updateData = {};

    if (name !== undefined) {
      if (name.trim() === "") {
        return res.status(400).json({ error: "Product name cannot be empty." });
      }
      updateData.name = name.trim();
    }

    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }

    if (unity !== undefined) {
      if (unity.trim() === "") {
        return res.status(400).json({ error: "Product unity cannot be empty." });
      }
      updateData.unity = unity.trim();
    }

    if (currentStock !== undefined) {
      const parsedStock = parseInt(currentStock, 10);
      if (isNaN(parsedStock) || parsedStock < 0) {
        return res.status(400).json({ error: "currentStock must be a non-negative integer." });
      }
      updateData.currentStock = parsedStock;
    }

    if (minimunStock !== undefined) {
      const parsedMin = parseInt(minimunStock, 10);
      if (isNaN(parsedMin) || parsedMin < 0) {
        return res.status(400).json({ error: "minimunStock must be a non-negative integer." });
      }
      updateData.minimunStock = parsedMin;
    }

    if (categoryId !== undefined) {
      const catId = parseInt(categoryId, 10);
      if (isNaN(catId)) {
        return res.status(400).json({ error: "CategoryId must be an integer." });
      }
      const category = await prisma.category.findUnique({ where: { id: catId } });
      if (!category) {
        return res.status(404).json({ error: "Category not found." });
      }
      updateData.categoryId = catId;
    }

    if (supplierId !== undefined) {
      const supId = parseInt(supplierId, 10);
      if (isNaN(supId)) {
        return res.status(400).json({ error: "SupplierId must be an integer." });
      }
      const supplier = await prisma.supplier.findUnique({ where: { id: supId } });
      if (!supplier) {
        return res.status(404).json({ error: "Supplier not found." });
      }
      updateData.supplierId = supId;
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        supplier: true
      }
    });

    return res.status(200).json(updatedProduct);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const productExists = await prisma.product.findUnique({ where: { id } });
    if (!productExists) {
      return res.status(404).json({ error: "Product not found." });
    }

    const associatedMovements = await prisma.stockMovement.count({
      where: { productId: id }
    });
    if (associatedMovements > 0) {
      return res.status(400).json({ error: "Cannot delete product with existing stock movements." });
    }

    await prisma.product.delete({
      where: { id }
    });

    return res.status(200).json({ message: "Product successfully deleted." });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
