import jwt from "jsonwebtoken";
import authConfig from "../../config/auth.js";

const authMiddleware = (req, res, next) => {
  const authToken = req.headers.authorization;
  const [scheme, token] = authToken?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ erro: "token not provided" });
  }

  try {
    const decoded = jwt.verify(token, authConfig.secret);

    req.userId = decoded.id;
    req.userName = decoded.name;
    req.userIsAdmin = decoded.admin;

    return next();
  } catch (_error) {
    return res.status(401).json({ erro: "token is invalid" });
  }
};

export default authMiddleware;