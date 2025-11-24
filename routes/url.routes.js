import express from "express";
import "dotenv/config";
import { shorterPostRequestBodySchema } from "../validation/request.validation.js";
import db from "../db/index.js";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import { ensureAuthenticated } from "../middlewares/auth.middleware.js";
import { urlsTable } from "../models/index.js";
const router = express.Router();

router.post("/shorter", ensureAuthenticated, async function (req, res) {
  const validationResult = await shorterPostRequestBodySchema.safeParseAsync(
    req.body
  );
  if (validationResult.error) {
    return res.status(400).json({ error: validationResult.error });
  }

  const { url, code } = validationResult.data;
  const shortCode = code ?? nanoid(6);

  const [result] = await db
    .insert(urlsTable)
    .values({
      code: shortCode, // ✅ FIXED
      targetUrl: url, // ✅ FIXED
      userId: req.user.id, // ✅ FIXED
    })
    .returning({
      id: urlsTable.id,
      code: urlsTable.code,
      targetUrl: urlsTable.targetUrl,
    });

  return res.status(201).json({
    id: result.id,
    shortCode: result.code,
    targetURL: result.targetUrl,
  });
});
router.get("/codes", ensureAuthenticated, async function (req, res) {
  const codes = await db
    .select()
    .from(urlsTable)
    .where(eq(urlsTable.userId, req.user.id));
  return res.json({ codes });
});
router.delete("/:id", ensureAuthenticated, async function (req, res) {
  const id = req.params.id;
  await db
    .delete(urlsTable)
    .where(and(eq(urlsTable.id, id), eq(urlsTable.userId, req.user.id)));
  return res.status(200).json({ delete: true });
});
router.get("/:shortCode", async function (req, res) {
  const code = req.params.shortCode;
  const [result] = await db
    .select({
      targetURL: urlsTable.targetUrl,
    })
    .from(urlsTable)
    .where(eq(urlsTable.shortCode, code));
  if (!result) {
    return res.status(404).json({ error: "Invalid Url" });
  }
  return res.redirect(result.targetURL);
});
export default router;
