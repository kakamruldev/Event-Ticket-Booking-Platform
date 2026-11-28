import config from "./config/index";
import app from "./app";
import { initDB } from "./db";

const main = async () => {
  initDB();
  app.listen(config.port, () => {
    console.log(`http://localhost:${config.port}`);
  });
};

main();
