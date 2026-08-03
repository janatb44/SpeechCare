const jwt = require("jsonwebtoken");

function requireAuth(request, response, next) {
  try {
    const authorizationHeader = request.headers.authorization;

    if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
      return response.status(401).json({
        message: "Authentication token is required.",
      });
    }

    const token = authorizationHeader.split(" ")[1];
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

    request.user = {
      id: decodedToken.userId,
      role: decodedToken.role,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return response.status(401).json({
        message: "Your session has expired. Please log in again.",
      });
    }

    return response.status(401).json({
      message: "Invalid authentication token.",
    });
  }
}

function allowRoles(...allowedRoles) {
  return (request, response, next) => {
    if (!request.user || !allowedRoles.includes(request.user.role)) {
      return response.status(403).json({
        message: "You do not have permission to perform this action.",
      });
    }

    next();
  };
}

module.exports = {
  requireAuth,
  allowRoles,
};
