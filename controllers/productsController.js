import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function getAllProducts(req, res) {
  try {
    const products = await prisma.products.findMany({
      include: {
        category: {
          select: { name: true },
        },
      },
    });
    res.json(products);
  } catch (err) {
    console.error("Error executing query", err.stack);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const product = await prisma.products.findUnique({
      where: { id: parseInt(id) },
      include: {
        category: {
          select: { name: true },
        },
      },
    });
    if (!product) {
      return res.status(404).json({ message: "Product Not Found" });
    }
    res.json(product);
  } catch (error) {
    console.log("Error executing query");
    res.status(500).json({ error: "Internal Server Error" });
  }
}

async function createProduct(req, res) {
  try {
    const { name, price, stock, description, slug, categoryId } = req.body;
    const product = await prisma.products.create({
      data: {
        name,
        price,
        stock,
        description,
        slug,
        categoryId,
      },
    });
    res.status(201).json(product);
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, price, stock, description, slug, categoryId } = req.body;
    const product = await prisma.products.update({
      where: { id: parseInt(id) },
      data: { name, price, stock, description, slug, categoryId },
    });
    if (!product) {
      return res.status(404).json({ message: "Product Not Found" });
    }
    res.json(product);
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const product = await prisma.products.delete({
      where: { id: parseInt(id) },
    });
    if (!product) {
      return res.status(404).json({ message: "Product Not Found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function getCategoryStats(req, res) {
  try {
    const stats = await prisma.products.groupBy({
      by: ["categoryId"],
      _count: true,
      _avg: { price: true },
      _min: { price: true },
      _max: { price: true },
    });

    const formattedStats = stats.map((stat) => ({
      category: stat.categoryId,
      productCount: stat._count,
      averagePrice: stat._avg.price,
      minPrice: stat._min.price,
      maxPrice: stat._max.price,
    }));
    res.json(formattedStats);
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function buyProduct(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const user = await prisma.users.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ message: "User Not Found" });
    }

    const product = await prisma.products.findUnique({
      where: { id: parseInt(id) },
    });

    if (!product) {
      return res.status(404).json({ message: "Product Not Found" });
    }

    if (product.stock === 0) {
      return res.status(400).json({ message: "Product Out of Stock" });
    }
    await prisma.products.update({
      where: { id: parseInt(id) },
      data: { stock: product.stock - 1 },
    });

    const userProduct = await prisma.usersProducts.create({
      data: {
        userId,
        productId: parseInt(id),
      },
    });

    res.json(userProduct);
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}
export {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategoryStats,
  buyProduct,
};
