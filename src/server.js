import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { generatePost, ensureOutputsDir, toKebabCase } from "./blogGenerator.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 정적 파일 서빙 (main 폴더)
const mainDir = path.join(__dirname, "..", "main");
app.use(express.static(mainDir));

// 루트 경로에서 index.html 서빙
app.get("/", (req, res) => {
  const indexPath = path.join(mainDir, "index.html");
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ error: "index.html을 찾을 수 없습니다." });
  }
});

// 블로그 글 생성 API
app.post("/api/generate", async (req, res) => {
  // 응답이 이미 전송되었는지 확인
  let responseSent = false;
  
  const sendResponse = (status, data) => {
    if (!responseSent) {
      responseSent = true;
      res.status(status).json(data);
    }
  };

  try {
    const { keyword, length = "medium" } = req.body;
    
    if (!keyword || keyword.trim().length === 0) {
      return sendResponse(400, { error: "키워드가 필요합니다." });
    }

    // 길이 검증
    const validLengths = ["short", "medium", "long"];
    const articleLength = validLengths.includes(length) ? length : "medium";

    console.log(`[생성 시작] 키워드: ${keyword}, 길이: ${articleLength}`);
    
    // OpenAI API 키 확인
    if (!process.env.OPENAI_API_KEY) {
      console.error("OPENAI_API_KEY가 설정되지 않았습니다.");
      return sendResponse(500, { 
        error: "서버 설정 오류",
        message: "OPENAI_API_KEY가 .env 파일에 설정되어 있어야 합니다."
      });
    }

    const article = await generatePost({ keyword: keyword.trim(), length: articleLength });
    const outDir = ensureOutputsDir();
    const fileBase = `${new Date().toISOString().slice(0,10)}-${toKebabCase(keyword)}`;
    const outPath = path.join(outDir, `${fileBase}.md`);
    fs.writeFileSync(outPath, article, "utf8");
    
    console.log(`[완료] 파일 저장: ${outPath}`);
    
    sendResponse(200, {
      success: true,
      keyword,
      length: articleLength,
      article,
      filename: `${fileBase}.md`,
      date: new Date().toISOString().slice(0, 10)
    });
  } catch (error) {
    console.error("오류 상세:", error);
    console.error("에러 스택:", error.stack);
    
    // OpenAI API 에러 처리
    let errorMessage = "블로그 글 생성 중 오류가 발생했습니다.";
    if (error instanceof Error) {
      if (error.message.includes("API key") || error.message.includes("authentication")) {
        errorMessage = "OpenAI API 키가 유효하지 않습니다. API 키를 확인해주세요.";
      } else if (error.message.includes("rate limit")) {
        errorMessage = "API 사용량 한도를 초과했습니다. 잠시 후 다시 시도해주세요.";
      } else if (error.message.includes("network") || error.message.includes("fetch")) {
        errorMessage = "네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.";
      } else {
        errorMessage = error.message || errorMessage;
      }
    }
    
    sendResponse(500, { 
      error: errorMessage,
      message: error.message || "알 수 없는 오류가 발생했습니다."
    });
  }
});

// 히스토리 조회 API (날짜별)
app.get("/api/history", (req, res) => {
  try {
    const outDir = path.join(__dirname, "..", "outputs");
    
    if (!fs.existsSync(outDir)) {
      return res.json({ history: [] });
    }

    const files = fs.readdirSync(outDir)
      .filter(file => file.endsWith(".md"))
      .map(file => {
        const filePath = path.join(outDir, file);
        const stats = fs.statSync(filePath);
        const content = fs.readFileSync(filePath, "utf8");
        const dateMatch = file.match(/^(\d{4}-\d{2}-\d{2})-/);
        
        return {
          filename: file,
          date: dateMatch ? dateMatch[1] : "unknown",
          content,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime
        };
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    // 날짜별로 그룹화
    const groupedByDate = {};
    files.forEach(file => {
      if (!groupedByDate[file.date]) {
        groupedByDate[file.date] = [];
      }
      groupedByDate[file.date].push(file);
    });

    res.json({ 
      history: files,
      groupedByDate 
    });
  } catch (error) {
    console.error("히스토리 조회 오류:", error);
    res.status(500).json({ 
      error: "히스토리 조회 중 오류가 발생했습니다.",
      message: error.message 
    });
  }
});

// 특정 파일 조회 API
app.get("/api/article/:filename", (req, res) => {
  try {
    const { filename } = req.params;
    const outDir = path.join(__dirname, "..", "outputs");
    const filePath = path.join(outDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "파일을 찾을 수 없습니다." });
    }

    const content = fs.readFileSync(filePath, "utf8");
    const stats = fs.statSync(filePath);
    
    res.json({
      filename,
      content,
      createdAt: stats.birthtime,
      modifiedAt: stats.mtime
    });
  } catch (error) {
    console.error("파일 조회 오류:", error);
    res.status(500).json({ 
      error: "파일 조회 중 오류가 발생했습니다.",
      message: error.message 
    });
  }
});

// 에러 핸들링 미들웨어 (모든 라우트 다음에 위치)
app.use((err, req, res, next) => {
  console.error('미들웨어 에러:', err);
  if (!res.headersSent) {
    res.status(500).json({ 
      error: "서버 내부 오류가 발생했습니다.",
      message: err.message 
    });
  }
});

// 서버 시작 전 에러 핸들링
process.on('unhandledRejection', (reason, promise) => {
  console.error('처리되지 않은 Promise 거부:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('처리되지 않은 예외:', error);
  process.exit(1);
});

app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
  console.log(`OpenAI API Key 설정 확인: ${process.env.OPENAI_API_KEY ? "✓" : "✗"}`);
  if (!process.env.OPENAI_API_KEY) {
    console.warn('경고: OPENAI_API_KEY가 설정되지 않았습니다. 환경변수나 .env 파일에 설정해주세요.');
  }
});

