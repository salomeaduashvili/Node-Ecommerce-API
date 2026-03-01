const isAdminAuth = (req, res, next) => {
  if (req.user.roleId !== 1) {
    return res.status(403).json({ message: "Forbidden action: Admins Only" });
  }
  next();
};

export default isAdminAuth;
