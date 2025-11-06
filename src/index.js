import fs from "fs";
import path from "path";
import readline from "readline";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { generatePost, ensureOutputsDir, toKebabCase } from "./blogGenerator.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createReadline() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
}

function askQuestion(rl, question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  const argKeyword = process.argv.slice(2).join(" ");
  let keyword = argKeyword && argKeyword.trim().length > 0 ? argKeyword.trim() : null;
  if (!keyword && process.env.BLOG_KEYWORD && process.env.BLOG_KEYWORD.trim().length > 0) {
    keyword = process.env.BLOG_KEYWORD.trim();
  }
  if (!keyword && process.env.BLOG_KEYWORD_FILE) {
    try {
      const filePath = path.resolve(process.env.BLOG_KEYWORD_FILE);
      const fromFile = fs.readFileSync(filePath, "utf8").trim();
      if (fromFile) keyword = fromFile;
    } catch (_) {
      // ignore file read errors, fallback to prompt
    }
  }

  if (!keyword) {
    const rl = createReadline();
    try {
      keyword = (await askQuestion(rl, "키워드를 입력하세요: ")).trim();
      if (!keyword) {
        console.error("키워드가 필요합니다. 프로그램을 종료합니다.");
        process.exit(1);
      }
    } finally {
      rl.close();
    }
  }

  try {
    console.log(`\n[생성 시작] 키워드: ${keyword}`);
    const article = await generatePost({ keyword });
    const outDir = ensureOutputsDir();
    const fileBase = `${new Date().toISOString().slice(0,10)}-${toKebabCase(keyword)}`;
    const outPath = path.join(outDir, `${fileBase}.md`);
    fs.writeFileSync(outPath, article, "utf8");
    console.log(`\n[완료] 파일 저장: ${outPath}`);
    console.log("\n미리보기:\n");
    console.log(article.split("\n").slice(0, 20).join("\n"));
    console.log("\n(전체 내용은 저장된 .md 파일을 확인하세요.)\n");
  } catch (err) {
    console.error("오류가 발생했습니다:", err?.message || err);
    process.exit(1);
  }
}

main();


