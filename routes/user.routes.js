import express from "express";
import db from "../db/index.js";
import { userTable } from "../models/index.js";
import hashPasswordWithSalt from "../utils/hash.js";
import { createUser } from "../user/createuser.js";

import { createUserToken } from "../utils/token.js";
import {
  signupPostRequestBodySchema,
  loginPostRequestBodySchema,
} from "../validation/request.validation.js";
import { getUserByEmail } from "../services/user.service.js";
const router = express.Router();
router.post("/signup", async (req, res) => {
  const validationResult = await signupPostRequestBodySchema.safeParseAsync(
    req.body
  );
  if (validationResult.error) {
    return res.status(400).json({ error: validationResult.error.format() });
  }
  const { firstname, lastname, email, password } = validationResult.data;
  const existingUser = await getUserByEmail(email);
  if (existingUser) {
    return res
      .status(400)
      .json({ error: `User with this email${email} is already exists!` });
  }
  const { salt, password: hashedPassword } = hashedPasswordWithSalt(password);
  const user = await createUser(
    email,
    firstname,
    lastname,
    salt,
    hashedPassword
  );
});
router.post("/login", async (req, res) => {
  // Validate input
  const validationResult = await loginPostRequestBodySchema.safeParseAsync(
    req.body
  );

  if (validationResult.error) {
    return res.status(400).json({ error: validationResult.error });
    // OR: return res.status(400).json(validationResult.error.format());
  }

  const { email, password } = validationResult.data;

  // Get user from DB
  const user = await getUserByEmail(email);

  if (!user) {
    return res
      .status(404)
      .json({ error: `User with email ${email} does not exist` });
  }

  // Hash the entered password with user's salt
  const { password: hashedPassword } = hashPasswordWithSalt(
    password,
    user.salt
  );

  // Compare hashed passwords
  if (user.password !== hashedPassword) {
    return res.status(401).json({ error: "Invalid password" });
  }

  // Generate token
  const token = await createUserToken({ id: user.id });
  return res.json({ token });
});

export default router;
