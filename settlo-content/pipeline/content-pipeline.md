---
title: "세틀로 콘텐츠 자동 생산 파이프라인"
version: 1.0
---

# 세틀로 콘텐츠 파이프라인 설계

## 아키텍처

```
[호주 정부 사이트] → [AI 추출/요약] → [AI 번역 (13개 언어)] → [SEO 최적화] → [세틀로 DB] → [웹/앱]
```

## 1단계: 콘텐츠 소스 수집

### 자동 모니터링 대상 정부 사이트
| 사이트 | URL | 모니터링 주기 |
|--------|-----|-------------|
| ATO | ato.gov.au | 월 1회 |
| Services Australia | servicesaustralia.gov.au | 월 1회 |
| Home Affairs | homeaffairs.gov.au | 주 1회 (비자 변경 빈번) |
| Fair Work | fairwork.gov.au | 분기 1회 (최저임금 연 1회 변경) |
| Study Australia | studyaustralia.gov.au | 분기 1회 |
| Health Direct | healthdirect.gov.au | 월 1회 |

### 수집 방법
- **Cloudflare Workers** (기존 인프라 활용)로 주기적 크롤링
- 변경 감지 시 → AI 파이프라인 트리거
- RSS/Atom 피드 있는 사이트는 피드 구독

## 2단계: AI 콘텐츠 처리

### 추출 → 단순화 → 구조화
```
원문 (정부 사이트 영어)
  ↓ Claude/GPT API
"쉬운 영어" 버전 (Plain English)
  - 법률 용어 → 일상 용어
  - 단계별 체크리스트 형식
  - "이것만 알면 됨" 요약
  ↓
JSON 구조화
  {
    "title": "...",
    "summary": "...",
    "steps": [...],
    "requirements": [...],
    "tips": [...],
    "warnings": [...],
    "source_url": "...",
    "last_updated": "..."
  }
```

### 프롬프트 템플릿
```
당신은 호주 정착 가이드 작성자입니다.
다음 정부 페이지의 핵심 정보를 추출하여:
1. 누가 해당되는지 (대상)
2. 필요한 서류
3. 단계별 절차 (번호 매기기)
4. 비용과 소요 시간
5. 주의사항
6. 다음에 할 일
형식으로 정리하세요. 법률 용어는 쉬운 말로 바꾸세요.
```

## 3단계: AI 다국어 번역

### 대상 언어 (13개 — 호주 이민자 주요 언어)
| 우선순위 | 언어 | 호주 사용 인구 |
|---------|------|-------------|
| 1 | 한국어 (ko) | ~100,000 |
| 2 | 중국어 간체 (zh-CN) | ~700,000 |
| 3 | 중국어 번체 (zh-TW) | ~150,000 |
| 4 | 힌디어 (hi) | ~400,000 |
| 5 | 아랍어 (ar) | ~350,000 |
| 6 | 베트남어 (vi) | ~300,000 |
| 7 | 타갈로그어 (tl) | ~300,000 |
| 8 | 스페인어 (es) | ~150,000 |
| 9 | 네팔어 (ne) | ~130,000 |
| 10 | 일본어 (ja) | ~100,000 |
| 11 | 태국어 (th) | ~80,000 |
| 12 | 인도네시아어 (id) | ~90,000 |
| 13 | 영어 Plain (en-simple) | 모든 비영어권 |

### 번역 품질 보장
- **1차:** AI 번역 (Claude API)
- **2차:** AI 자체 검증 (역번역 비교)
- **3차:** 커뮤니티 검증 (각 언어 사용자 피드백)

### 비용 추정 (Claude API 기준)
- 1개 가이드 (약 2,000자) × 13개 언어 ≈ $0.50-1.00
- Phase 1 (7개 가이드) × 13개 언어 = 91개 콘텐츠 ≈ $5-10
- 전체 (60개 가이드) × 13개 언어 = 780개 콘텐츠 ≈ $40-80

## 4단계: SEO 최적화

### 각 콘텐츠에 자동 생성
- **SEO 타이틀** (각 언어별)
- **메타 디스크립션** (160자 이내)
- **키워드** (5-10개)
- **FAQ 스키마** (구글 검색 노출용)
- **hreflang 태그** (다국어 SEO)

### URL 구조
```
settlo.com.au/ko/tfn-신청           (한국어)
settlo.com.au/zh/tfn-申请            (중국어)
settlo.com.au/en/apply-for-tfn       (영어)
settlo.com.au/ar/التقدم-بطلب-tfn      (아랍어)
```

## 5단계: Supabase 데이터 구조

### 테이블 설계
```sql
-- 가이드 콘텐츠
CREATE TABLE guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  phase TEXT NOT NULL,
  source_url TEXT,
  last_verified TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 다국어 콘텐츠
CREATE TABLE guide_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guide_id UUID REFERENCES guides(id),
  language TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT[],
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(guide_id, language)
);

-- 콘텐츠 변경 추적
CREATE TABLE content_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guide_id UUID REFERENCES guides(id),
  change_type TEXT,
  change_description TEXT,
  detected_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 6단계: 자동 업데이트

### 변경 감지 → 자동 업데이트 흐름
```
정부 사이트 변경 감지 (Cloudflare Worker, 주기적)
  ↓
변경 내용 diff 추출
  ↓
AI가 가이드 업데이트 여부 판단
  ↓
필요 시 → 가이드 자동 수정 → 13개 언어 재번역
  ↓
관리자 알림 (Slack/이메일) → 검토 후 게시
```

## 기술 스택 요약

| 역할 | 도구 |
|------|------|
| 크롤링/모니터링 | Cloudflare Workers |
| AI 처리/번역 | Claude API (Anthropic) |
| 데이터베이스 | Supabase (PostgreSQL) |
| 프론트엔드 | Next.js 또는 Nuxt.js |
| CDN/호스팅 | Cloudflare Pages |
| SEO | 자동 생성 sitemap, hreflang, schema |
| 분석 | Google Analytics 4 + Search Console |
