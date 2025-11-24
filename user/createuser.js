import db from "../db/index.js";
import { userTable } from "../models/user.model.js";
export async function createUser(
  email,
  firstname,
  lastname,
  salt,
  hashedPassword
) {
  const [user] = await db
    .insert(userTable)
    .values({
      email,
      firstname,
      lastname,
      salt,
      password: hashedPassword,
    })
    .returning({ id: userTable.id });
  //   return res.status(201).json({ data: { userId: user.id } });
  return user;
}
