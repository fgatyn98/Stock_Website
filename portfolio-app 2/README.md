# 포트폴리오 트래커

자동매수 투자일지 + 실시간 주가 포트폴리오 대시보드

## 로컬 실행

```bash
npm install
cp .env.local.example .env.local
# .env.local 파일 열어서 비밀번호와 JWT_SECRET 설정
npm run dev
```

`http://localhost:3000` 에서 확인

## Vercel 배포 방법

1. [GitHub](https://github.com)에 이 코드 올리기
   ```bash
   git init
   git add .
   git commit -m "first commit"
   git remote add origin https://github.com/본인계정/portfolio-tracker.git
   git push -u origin main
   ```

2. [Vercel](https://vercel.com) 접속 → **New Project** → GitHub 레포 선택

3. **Environment Variables** 설정 (중요!)
   | Key | Value |
   |-----|-------|
   | `APP_PASSWORD` | 원하는 비밀번호 |
   | `JWT_SECRET` | 랜덤 문자열 32자 이상 |

4. **Deploy** 클릭 → 완료!

## 종목 수정

`src/lib/holdings.ts` 파일에서 수량/단가 수정 가능

## 주가 업데이트 주기

자동으로 5분마다 새로고침됩니다.
Yahoo Finance API 사용 (무료, 15분 지연).
