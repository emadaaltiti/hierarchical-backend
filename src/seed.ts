
import dotenv from "dotenv";
dotenv.config();
import { seed } from "./services/seeder";

const scaleEnv = process.env.SEED_SCALE;
const scale = scaleEnv ? Number(scaleEnv) : 1.0;

seed(scale)
  .then(() => {
    console.log("Seed complete");
    process.exit(0);
  })
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  });
