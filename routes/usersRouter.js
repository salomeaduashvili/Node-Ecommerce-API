import express from "express";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  signUp,
  logIn,
  userProfile,
  forgotPassword,
  resetPassword,
} from "../controllers/usersController.js";

import authorization from "../middlewares/authorization.js";
import isAdminAuth from "../middlewares/isAdminAuth.js";

const usersRouter = express.Router();

usersRouter
  .route("/")
  .get(authorization, isAdminAuth, getAllUsers)
  .post(authorization, isAdminAuth, createUser);
usersRouter.route("/profile").get(authorization, userProfile);
usersRouter.route("/forgot-password").post(forgotPassword);
usersRouter.route("/reset-password").post(resetPassword);
usersRouter
  .route("/:id")
  .get(authorization, isAdminAuth, getUserById)
  .put(authorization, isAdminAuth, updateUser)
  .patch(authorization, isAdminAuth, updateUser)
  .delete(authorization, isAdminAuth, deleteUser);
usersRouter.route("/signup").post(signUp);
usersRouter.route("/login").post(logIn);

export default usersRouter;
