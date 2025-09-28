import express from "express";
import "dotenv/config";
import { db } from "./config/db.js";
import { favTable } from "./database/schema.js";
import { and, eq } from "drizzle-orm";
import job from "./config/cron.js";


const app = express();
const port = process.env.PORT;
if(process.env.NODE_ENV === "production") job.start()
job.start()
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ sucess: true });
});

app.post("/api/favorites", async (req, res) => {
  try {
    const { userId, recipeId, title, image, cookTime, servings } = req.body;

    if (!userId || !recipeId || !title) {
      return res.status(400).send("Missing required fields");
    }

    const newFavorite = await db
      .insert(favTable)
      .values({
        userId,
        recipeId,
        title,
        image,
        cookTime,
        servings,
      })
      .returning();

    res.status(200).json(newFavorite[0]);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.delete("/api/favorite/:userId/:recipeId", async (req, res) => {
  try {
    const { userId, recipeId } = req.params;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    if (!recipeId) {
      return res.status(400).json({ error: "Recipe ID is required" });
    }
    await db
      .delete(favTable)
      .where(
        and(
          eq(favTable.userId, userId),
          eq(favTable.recipeId, parseInt(recipeId))
        )
      );
    return res.status(200).send("Favorite Deleted Sucessfully")
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get("/api/favorite/:userId" ,async(req,res)=>{
  try{
    const {userId} = req.params;
    const favoritedata = await db.select().from(favTable).where(eq(favTable.userId,userId));
    if(favoritedata.length === 0){
      return res.status(404).send("User has not saved anything yet")
    }
    return res.status(200).json({favoritedata})

  }catch(err){
      res.status(500).send(err.message);
  }


})

app.listen(port, () => {
  console.log("server is running", port);
});
