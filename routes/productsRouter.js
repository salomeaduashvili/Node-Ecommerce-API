import express from "express";
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategoryStats,
  buyProduct,
} from "../controllers/productsController.js";

import authorization from "../middlewares/authorization.js";
import isAdminAuth from "../middlewares/isAdminAuth.js";
import isManagerAuth from "../middlewares/isManagerAuth.js";
const productsRouter = express.Router();

productsRouter
  .route("/")
  .get(getAllProducts)
  .post(authorization, isManagerAuth, createProduct);
productsRouter
  .route("/category-stats")
  .get(authorization, isManagerAuth, getCategoryStats);
productsRouter
  .route("/:id")
  .get(getProductById)
  .put(authorization, isManagerAuth, updateProduct)
  .patch(authorization, isManagerAuth, updateProduct)
  .delete(authorization, isAdminAuth, deleteProduct);

productsRouter.route("/buyProduct/:id").post(authorization, buyProduct);
export default productsRouter;
