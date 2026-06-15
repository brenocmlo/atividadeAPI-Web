const prisma = require('../prisma');


const listCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    return res.status(200).json(categories);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};


const getCategoryById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid category ID." });
    }

    const category = await prisma.category.findUnique({
      where: { id }
    });

    if (!category) {
      return res.status(404).json({ error: "Category not found." });
    }

    return res.status(200).json(category);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};


const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ error: "Category name is required." });
    }

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        description: description ? description.trim() : null
      }
    });

    return res.status(201).json(category);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: "Category name already exists." });
    }
    return res.status(500).json({ error: error.message });
  }
};


const updateCategory = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid category ID." });
    }

    const { name, description } = req.body;


    const categoryExists = await prisma.category.findUnique({
      where: { id }
    });
    if (!categoryExists) {
      return res.status(404).json({ error: "Category not found." });
    }

    const updateData = {};
    if (name !== undefined) {
      if (name.trim() === "") {
        return res.status(400).json({ error: "Category name cannot be empty." });
      }
      updateData.name = name.trim();
    }
    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: updateData
    });

    return res.status(200).json(updatedCategory);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: "Category name already exists." });
    }
    return res.status(500).json({ error: error.message });
  }
};


const deleteCategory = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid category ID." });
    }

    const categoryExists = await prisma.category.findUnique({
      where: { id }
    });
    if (!categoryExists) {
      return res.status(404).json({ error: "Category not found." });
    }

    // Check if category is associated with any products
    const associatedProducts = await prisma.product.count({
      where: { categoryId: id }
    });
    if (associatedProducts > 0) {
      return res.status(400).json({ error: "Cannot delete category associated with products." });
    }

    await prisma.category.delete({
      where: { id }
    });

    return res.status(200).json({ message: "Category successfully deleted." });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
