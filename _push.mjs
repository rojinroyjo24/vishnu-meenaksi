import { execFileSync } from "node:child_process";
execFileSync("git", ["push", "-u", "origin", "main"], { stdio: "inherit" });
