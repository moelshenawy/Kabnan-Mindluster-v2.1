const { spawn } = require("node:child_process");
const { resolve } = require("node:path");

const port = process.env.PORT || "4000";
const cliPath = resolve(process.cwd(), "node_modules", "json-server", "lib", "cli", "bin.js");

const child = spawn(
  process.execPath,
  [cliPath, "--watch", "db.json", "--host", "0.0.0.0", "--port", String(port)],
  {
    stdio: "inherit",
    env: process.env,
  },
);

child.on("error", (error) => {
  console.error(error);
  process.exit(1);
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});
