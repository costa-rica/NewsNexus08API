import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

// Extend Express Request type to include user property
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

async function authenticateToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  // Import User model dynamically to avoid circular dependencies
  const { User } = await import("NewsNexus08Db");

  if (process.env.AUTHENTIFICATION_TURNED_OFF === "true") {
    const user = await User.findOne({
      where: { email: "nickrodriguez@kineticmetrics.com" },
    });
    req.user = user;
    return next();
  }

  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (token == null) {
    res.status(401).json({ message: "Token is required" });
    return;
  }

  jwt.verify(token, process.env.JWT_SECRET as string, async (err: any, decoded: any) => {
    if (err) {
      res.status(403).json({ message: "Invalid token" });
      return;
    }
    const { id } = decoded;
    const user = await User.findByPk(id);
    req.user = user;
    next();
  });
}

async function findUserByEmail(email: string): Promise<any | null> {
  try {
    // Import User model dynamically to avoid circular dependencies
    const { User } = await import("NewsNexus08Db");

    const user = await User.findOne({ where: { email } });
    if (!user) {
      console.log("User not found");
    }
    console.log(user);
    return user;
  } catch (error) {
    console.error("Error finding user by email:", error);
    return null;
  }
}

// for ACCEPTED_EMAILS in .env just add "," to each new email (i.e. do not use [])
const restrictEmails = (email: string): boolean => {
  const acceptedEmailsEnv = process.env.ACCEPTED_EMAILS;

  // If ACCEPTED_EMAILS is not defined or empty, return false
  if (!acceptedEmailsEnv) {
    return true;
  }

  // Convert the comma-separated string into an array of emails
  const acceptedEmails = acceptedEmailsEnv.split(",");

  // Check if the provided email exists in the list of accepted emails
  return acceptedEmails.includes(email);
};

export {
  authenticateToken,
  findUserByEmail,
  restrictEmails,
};