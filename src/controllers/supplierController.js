const prisma = require('../prisma');

const listSuppliers = async (req, res) => {
  try {
    const suppliers = await prisma.supplier.findMany();
    return res.status(200).json(suppliers);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const getSupplierById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid supplier ID." });
    }

    const supplier = await prisma.supplier.findUnique({
      where: { id }
    });

    if (!supplier) {
      return res.status(404).json({ error: "Supplier not found." });
    }

    return res.status(200).json(supplier);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const createSupplier = async (req, res) => {
  try {
    const { name, cnpj, email, phone } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ error: "Supplier name is required." });
    }
    if (!cnpj || cnpj.trim() === "") {
      return res.status(400).json({ error: "Supplier CNPJ is required." });
    }

    const supplier = await prisma.supplier.create({
      data: {
        name: name.trim(),
        cnpj: cnpj.trim(),
        email: email ? email.trim() : null,
        phone: phone ? phone.trim() : null
      }
    });

    return res.status(201).json(supplier);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: "Supplier CNPJ already exists." });
    }
    return res.status(500).json({ error: error.message });
  }
};

const updateSupplier = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid supplier ID." });
    }

    const { name, cnpj, email, phone } = req.body;

    const supplierExists = await prisma.supplier.findUnique({
      where: { id }
    });
    if (!supplierExists) {
      return res.status(404).json({ error: "Supplier not found." });
    }

    const updateData = {};
    if (name !== undefined) {
      if (name.trim() === "") {
        return res.status(400).json({ error: "Supplier name cannot be empty." });
      }
      updateData.name = name.trim();
    }
    if (cnpj !== undefined) {
      if (cnpj.trim() === "") {
        return res.status(400).json({ error: "Supplier CNPJ cannot be empty." });
      }
      updateData.cnpj = cnpj.trim();
    }
    if (email !== undefined) {
      updateData.email = email ? email.trim() : null;
    }
    if (phone !== undefined) {
      updateData.phone = phone ? phone.trim() : null;
    }

    const updatedSupplier = await prisma.supplier.update({
      where: { id },
      data: updateData
    });

    return res.status(200).json(updatedSupplier);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: "Supplier CNPJ already exists." });
    }
    return res.status(500).json({ error: error.message });
  }
};

const deleteSupplier = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid supplier ID." });
    }

    const supplierExists = await prisma.supplier.findUnique({
      where: { id }
    });
    if (!supplierExists) {
      return res.status(404).json({ error: "Supplier not found." });
    }

    const associatedProducts = await prisma.product.count({
      where: { supplierId: id }
    });
    if (associatedProducts > 0) {
      return res.status(400).json({ error: "Cannot delete supplier associated with products." });
    }

    await prisma.supplier.delete({
      where: { id }
    });

    return res.status(200).json({ message: "Supplier successfully deleted." });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  listSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier
};
