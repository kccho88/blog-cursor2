## 창의적 블로그 글 생성기 (OpenAI)

단일 키워드를 입력하면, 가성비 좋은 GPT 모델(`gpt-4o-mini`)을 사용해 한국어로 창의적인 블로그 글을 생성하는 도구입니다.

### 🌐 GitHub Pages 데모
**[https://kccho88.github.io/blog-cursor2/](https://kccho88.github.io/blog-cursor2/)**

GitHub Pages에서 데모 버전을 체험해보세요! 
- 실제 AI 생성은 되지 않지만 UI와 기본 기능을 확인할 수 있습니다
- 로컬 스토리지를 이용한 데모 글 생성 기능 제공
- 완전한 기능을 사용하려면 아래 로컬 설치 방법을 따라주세요

### 준비물
- Node.js 18+
- OpenAI API Key

### 설치
1) 프로젝트 클론
```bash
git clone https://github.com/kccho88/blog-cursor2.git
cd blog-cursor2
```

2) 의존성 설치
```bash
npm install
```

3) 환경변수 설정
```bash
cp .env.example .env
# .env 파일의 OPENAI_API_KEY 값을 본인의 키로 채워 넣으세요
```

### 사용법

#### 🌐 웹 인터페이스 (권장)
웹 브라우저에서 사용할 수 있는 인터페이스입니다:

**방법 1: .env 파일 사용 (권장)**
프로젝트 루트에 `.env` 파일을 생성하고 다음 내용을 추가하세요:
```
OPENAI_API_KEY=여기에_본인의_API_키_입력
```

그 다음 서버 실행:
```bash
npm run server
```

**방법 2: 환경변수로 직접 전달 (Windows PowerShell)**
```powershell
$env:OPENAI_API_KEY="여기에_본인의_API_키_입력"; npm run server
```

서버가 실행되면 브라우저에서 `http://localhost:3000`으로 접속하세요.

**주요 기능:**
- 키워드 입력으로 블로그 글 생성 (짧은/보통/긴 길이 선택 가능)
- 날짜별 히스토리 조회
- 갱신 버튼으로 최신 글 불러오기
- 한 클릭으로 전체 글 복사 기능
- 마크다운 형식으로 예쁘게 렌더링
- 전체보기/접기 기능

#### 💻 CLI 사용법
- 키워드를 인자로 전달:

```bash
npm run gen "여행 사진 보정"
```

- 실행 후 프롬프트에 키워드 입력:

```bash
npm start
```

생성된 결과는 `outputs/` 폴더에 날짜-키워드 형식의 `.md` 파일로 저장됩니다.

### 기술 스택
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Node.js, Express
- **AI**: OpenAI GPT-4o-mini
- **배포**: GitHub Pages (정적 버전)

### 모델 및 비용
- 기본 모델: `gpt-4o-mini` (텍스트 생성에 가성비 우수)
- 온도(창의성): 0.9 (필요 시 코드 내에서 조정 가능)

### 프로젝트 구조
```
blog-cursor2/
├── index.html          # GitHub Pages 메인 페이지
├── main/
│   └── index.html      # 웹 인터페이스
├── src/
│   ├── index.js        # CLI 도구
│   ├── server.js       # Express 서버
│   └── blogGenerator.js # 블로그 생성 로직
├── outputs/            # 생성된 블로그 글 저장소
└── package.json
```

### GitHub Pages 배포
1. 이 저장소를 포크하거나 클론
2. GitHub 저장소 설정에서 Pages 활성화
3. Source를 "Deploy from a branch"로 설정
4. Branch를 "main"으로 선택
5. 몇 분 후 `https://[username].github.io/blog-cursor2/`에서 접속 가능

### 트러블슈팅
- `OPENAI_API_KEY가 .env에 설정되어 있어야 합니다.` 오류: `.env`에 키를 설정했는지 확인하세요.
- 프록시/네트워크 문제로 호출 실패 시 잠시 후 재시도하세요.
- GitHub Pages에서는 서버 기능이 제한되므로 완전한 기능은 로컬에서 사용하세요.

### 라이선스
MIT License


