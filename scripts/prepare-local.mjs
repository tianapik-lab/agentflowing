import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";

const path = ".dev.vars";
if (!existsSync(path)) {
  const secret = randomBytes(48).toString("base64url");
  writeFileSync(path, `BETTER_AUTH_SECRET=${secret}\n`, { flag: "wx" });
  console.log("Создан локальный секрет для входа.");
} else {
  console.log("Локальные настройки уже существуют — оставляем их без изменений.");
}
