import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function toKebabCase(s) {
  return s
    .toString()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();
}

export function ensureOutputsDir() {
  const outDir = path.join(__dirname, "..", "outputs");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  return outDir;
}

function buildSystemPrompt() {
  return (
    "당신은 탁월한 한국어 카피라이터이자 에디터입니다. " +
    "요청된 키워드를 중심으로, 신선한 관점과 구체적 사례, 사실 기반 정보, " +
    "실행 가능한 팁을 균형 있게 담아 창의적인 블로그 글을 작성하세요. " +
    "톤은 친근하지만 전문적이며, 불필요한 수사는 줄이고 핵심을 명확히 전달합니다. " +
    "표절을 금지하고, 독창적 표현과 구조를 사용하세요."
  );
}

function getLengthConfig(length = "medium") {
  const configs = {
    short: {
      charRange: "400~600자",
      subtitleCount: "2~3개",
      tipCount: "3~4개",
      maxTokens: 700,
      description: "짧고 간결한 글"
    },
    medium: {
      charRange: "900~1,400자",
      subtitleCount: "3~5개",
      tipCount: "4~6개",
      maxTokens: 1000,
      description: "표준 길이의 글"
    },
    long: {
      charRange: "1,800~2,500자",
      subtitleCount: "5~7개",
      tipCount: "6~8개",
      maxTokens: 2000,
      description: "상세하고 긴 글"
    }
  };
  
  return configs[length] || configs.medium;
}

function buildUserPrompt(keyword, length = "medium") {
  const config = getLengthConfig(length);
  
  return (
    `키워드: ${keyword}\n` +
    `글 길이 설정: ${config.description} (${config.charRange})\n` +
    "다음 요구사항을 만족하는 블로그 글을 한국어로 작성하세요:\n" +
    "- 제목 1개 (클릭을 유도하되 낚시 금지)\n" +
    "- 한 줄 훅 요약 (독자의 호기심 자극)\n" +
    `- 본문 ${config.charRange} 분량, 소제목 ${config.subtitleCount}\n` +
    "- 구체적 예시/비유, 간단한 데이터나 근거\n" +
    `- 마무리에 체크리스트 형태의 실천 팁 ${config.tipCount}\n` +
    "- 마크다운 형식 사용 (제목/소제목/목록 등)\n" +
    "- 광고성 문구·근거 없는 과장 금지\n" +
    "- 전문 용어는 간단히 풀이\n" +
    "- 키워드 남발 금지(자연스럽게 3~5회 내)\n" +
    `- 반드시 ${config.charRange} 분량에 맞춰 작성하세요. 너무 짧거나 길지 않게 주의하세요.\n`
  );
}

export async function generatePost({ keyword, length = "medium", model = "gpt-4o-mini", temperature = 0.9 }) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY가 .env에 설정되어 있어야 합니다.");
  }

  const config = getLengthConfig(length);
  const maxTokens = config.maxTokens;

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  try {
    const response = await client.chat.completions.create({
      model,
      temperature,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: buildSystemPrompt() },
        { role: "user", content: buildUserPrompt(keyword, length) }
      ]
    });

    const content = response.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error("모델이 유효한 응답을 반환하지 않았습니다.");
    }
    return content;
  } catch (error) {
    // OpenAI API 에러를 더 명확하게 처리
    if (error instanceof OpenAI.APIError) {
      if (error.status === 401) {
        throw new Error("OpenAI API 키가 유효하지 않습니다. API 키를 확인해주세요.");
      } else if (error.status === 429) {
        throw new Error("API 사용량 한도를 초과했습니다. 잠시 후 다시 시도해주세요.");
      } else if (error.status === 500) {
        throw new Error("OpenAI 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
      } else {
        throw new Error(`OpenAI API 오류 (${error.status}): ${error.message}`);
      }
    }
    throw error;
  }
}

