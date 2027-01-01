const { execFileSync } = require("node:child_process");
const git = (...args) => execFileSync("git", args, { maxBuffer: 100 * 1024 * 1024 });
const paths = git("ls-files","-z").toString().split("\0").filter(Boolean);
const forbidden = /(^|\/)(uploads|private|backups|node_modules|dist(-online)?|\.release)(\/|$)|(^|\/)\.env($|\.)|\.(key|pem|pfx|p12|sql|dump|bak|sql\.gz|bundle)$|First-login\.txt$/i;
const blocked = paths.filter(p => forbidden.test(p) && !["backend/schema.sql","backend/.env.example","frontend/.env.example"].includes(p));
if (blocked.length) throw new Error("Refusing to publish "+blocked.length+" local or sensitive files. Review the index privately.");
const checks = [
  "-----BEGIN ([A-Z0-9 ]+ )?PRIVATE KEY-----",
  "(gh[pousr]_|github_pat_)[[:alnum:]_]{30,}",
  "(password|jwt_secret|db_password|email_pass)[[:space:]]*[:=][[:space:]]*['\"][^'\"$]{6,}['\"]",
];
const { spawnSync } = require("node:child_process");
const scan = spawnSync("git", ["grep","--cached","-IilE","-e",checks.join("|"),"--","backend","frontend/src","deploy",":!backend/test",":!*.example"],{encoding:"utf8"});
if (scan.status === 0) throw new Error("Possible credentials in tracked source: "+scan.stdout.trim());
if (scan.status !== 1) throw new Error("Unable to scan index");
console.log("Git index checks passed");
