# 창의적 블로그 글 생성기

🌐 **[GitHub Pages에서 체험하기](https://kccho88.github.io/blog-cursor2/)**

OpenAI GPT를 활용한 한국어 블로그 글 자동 생성 도구입니다.

## 🚀 빠른 시작

### 온라인 데모 (GitHub Pages)
- 웹사이트: https://kccho88.github.io/blog-cursor2/
- 데모 기능으로 UI와 기본 동작을 확인할 수 있습니다

### 로컬 설치 (완전한 AI 기능)
```bash
git clone https://github.com/kccho88/blog-cursor2.git
cd blog-cursor2
npm install
echo "OPENAI_API_KEY=your_api_key_here" > .env
npm run server
```

## ✨ 주요 기능

- 🤖 OpenAI GPT-4o-mini 기반 한국어 블로그 글 생성
- 📏 3단계 길이 조절 (짧은/보통/긴 글)
- 💾 날짜별 히스토리 관리
- 📋 원클릭 복사 기능
- 🎨 마크다운 형식의 예쁜 렌더링
- 🌐 웹 인터페이스 + CLI 지원

## 🛠️ 기술 스택

- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **AI**: OpenAI GPT-4o-mini API
- **배포**: GitHub Pages

## 📱 사용법

1. 키워드 입력 (예: "인공지능", "여행", "요리")
2. 글 길이 선택 (짧은/보통/긴)
3. "생성하기" 버튼 클릭
4. 생성된 글 확인 및 복사

## 🔧 로컬 개발 환경 설정

### 필요사항
- Node.js 18+
- OpenAI API Key

### 설치 단계
1. 저장소 클론
2. 의존성 설치: `npm install`
3. 환경변수 설정: `.env` 파일에 `OPENAI_API_KEY` 추가
4. 서버 실행: `npm run server`
5. 브라우저에서 `http://localhost:3000` 접속

### CLI 사용
```bash
npm run gen "키워드"  # 직접 키워드 전달
npm start            # 프롬프트에서 키워드 입력
```

## 📁 프로젝트 구조
```
blog-cursor2/
├── index.html          # GitHub Pages 메인 페이지
├── main/index.html     # 웹 인터페이스 (데모 포함)
├── src/
│   ├── server.js       # Express 서버
│   ├── index.js        # CLI 도구
│   └── blogGenerator.js # AI 블로그 생성 로직
├── outputs/            # 생성된 블로그 글 저장소
└── package.json
```

## 🌍 배포

### GitHub Pages
- 자동 배포: main 브랜치에 푸시하면 자동으로 배포
- URL: https://kccho88.github.io/blog-cursor2/

### 로컬 서버
- 개발: `npm run server`
- CLI: `npm start` 또는 `npm run gen`

## 💡 사용 팁

- **키워드 선택**: 구체적이고 명확한 키워드일수록 좋은 결과
- **길이 조절**: 용도에 맞게 적절한 길이 선택
- **히스토리**: 생성된 모든 글은 날짜별로 자동 저장
- **복사**: 생성된 글을 클릭 한 번으로 클립보드에 복사

## 🔒 보안

- API 키는 `.env` 파일에 저장되며 Git에 커밋되지 않음
- 로컬 환경에서만 실제 AI 기능 사용 권장

## 📄 라이선스

MIT License