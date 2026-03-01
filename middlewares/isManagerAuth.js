const isManagerAuth = (req, res, next) => {
  if (req.user.roleId !== 2 && req.user.roleId !== 1) {
    return res
      .status(403)
      .json({ message: "Forbidden action: Amins or Managers only" });
  }
  next();
};

export default isManagerAuth;
