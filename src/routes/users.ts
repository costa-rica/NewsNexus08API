import express from "express";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { checkBodyReturnMissing } from "../modules/common";
import { authenticateToken } from "../modules/userAuthentication";

const router = express.Router();

router.get("/", (req: Request, res: Response) => {
  res.send("respond with a resource");
});

// 🔹 POST /users/register: Register User (Create)
router.post("/register", async (req: Request, res: Response): Promise<void> => {
  try {
    // Import models dynamically to avoid circular dependencies
    const { User, EntityWhoFoundArticle } = await import("NewsNexus08Db");

    const { password, email } = req.body;
    const { isValid, missingKeys } = checkBodyReturnMissing(req.body, [
      "password",
      "email",
    ]);

    if (!isValid) {
      res.status(400).json({ error: `Missing ${missingKeys.join(", ")}` });
      return;
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: "User already exists" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username: email.split("@")[0],
      password: hashedPassword,
      email,
    });

    // Create EntityWhoFoundArticle record for the admin user
    await EntityWhoFoundArticle.create({
      userId: user.id,
    });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET as string);

    res.status(201).json({
      message: "User created successfully",
      token,
      user: { username: user.username, email: user.email },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 POST /users/login: Login User (Read)
router.post("/login", async (req: Request, res: Response): Promise<void> => {
  try {
    // Import User model dynamically to avoid circular dependencies
    const { User } = await import("NewsNexus08Db");

    const { email, password } = req.body;
    const { isValid, missingKeys } = checkBodyReturnMissing(req.body, [
      "email",
      "password",
    ]);

    if (!isValid) {
      res.status(400).json({ error: `Missing ${missingKeys.join(", ")}` });
      return;
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      res.status(400).json({ error: "User not found" });
      return;
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      res.status(400).json({ error: "Invalid password" });
      return;
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET as string);
    res.json({
      message: "User logged in successfully",
      token,
      user: { username: user.username, email: user.email, isAdmin: user.isAdmin },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 POST /users/request-password-reset: Send reset token
router.post("/request-password-reset", async (req: Request, res: Response): Promise<void> => {
  try {
    // Import User model dynamically to avoid circular dependencies
    const { User } = await import("NewsNexus08Db");

    const { email } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET as string, {
      expiresIn: "5h",
    });
    // Reset link
    const resetLink = `${process.env.URL_KV_MANAGER_WEBSITE}/forgot-password/reset/${token}`;

    // TODO: Implement email sending functionality
    // await sendResetPasswordEmail(email, resetLink)
    //   .then(() => console.log("Email sent successfully"))
    //   .catch((error) => console.error("Email failed:", error));

    console.log(`Password reset link for ${email}: ${resetLink}`);

    res.json({ message: "Password reset email sent" });
  } catch (error) {
    console.error("Password reset request error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/reset-password/:token", async (req: Request, res: Response): Promise<void> => {
  try {
    // Import User model dynamically to avoid circular dependencies
    const { User } = await import("NewsNexus08Db");

    const token = req.params.token;
    const { password } = req.body;

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as any;
    const user = await User.findByPk(decoded.id);

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await user.update({ password: hashedPassword });

    res.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("Password reset error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 Delete User by ID
router.delete("/:id", authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    // Import User model dynamically to avoid circular dependencies
    const { User } = await import("NewsNexus08Db");

    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    await user.destroy();
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 POST /update/:userId: Update User (PATCH-like behavior)
router.post(
  "/update/:userId",
  authenticateToken, // Ensure the user is authenticated
  async (req: Request, res: Response): Promise<void> => {
    try {
      // Import User model dynamically to avoid circular dependencies
      const { User } = await import("NewsNexus08Db");

      const { userId } = req.params;
      const { username, password, email, isAdmin } = req.body;

      console.log(`Updating user ${userId}`);

      // Find the user by ID
      const user = await User.findByPk(userId);
      if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
      }

      // Prepare update object (only include non-null fields)
      const updatedFields: any = {};
      if (username) updatedFields.username = username;
      if (email) updatedFields.email = email;
      if (typeof isAdmin === "boolean") {
        updatedFields.isAdmin = isAdmin;
      }

      // If password is provided, hash it before updating
      if (password) {
        updatedFields.password = await bcrypt.hash(password, 10);
      }

      // Perform the update if there are fields to update
      if (Object.keys(updatedFields).length > 0) {
        await user.update(updatedFields);
        console.log(`User ${userId} updated successfully`);
      } else {
        console.log(`No updates applied for user ${userId}`);
      }

      res.status(200).json({ message: "Mise à jour réussie.", user });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;

