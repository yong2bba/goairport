# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # 의존성 설치
node server.js       # 서버 실행 (http://localhost:3000)
npm run dev          # nodemon으로 핫리로드 실행
```

배포:
```bash
gcloud run deploy goairport --source . --region asia-northeast3 --platform managed --allow-unauthenticated
gcloud run services update goairport --region asia-northeast3 --set-env-vars "SERVICE_KEY=...,KAKAO_REST_KEY=..."
```

## 환경변수 (.env)

| 변수명 | 설명 |
|--------|------|
| `SERVICE_KEY` | 공공데이터포털 항공편 API Decoding 키 (없으면 브라우저 UI에서 입력 가능) |
| `KAKAO_REST_KEY` | 카카오 로컬 API 키 (없으면 GPS 주소 변환 비활성) |
| `PORT` | 기본값 3000, Cloud Run에서는 8080으로 자동 주입 |

## 아키텍처

**server.js** — Express 서버. 외부 API 키를 클라이언트에 노출하지 않기 위한 프록시 역할만 담당.

| 엔드포인트 | 역할 |
|-----------|------|
| `GET /api/config` | 서버에 키가 설정됐는지 여부만 반환 (키 값 자체는 반환하지 않음) |
| `GET /api/flights` | 공공데이터포털 인천공항 출발 운항정보 API 프록시 |
| `GET /api/geocode` | 카카오 coord2address API 프록시 (좌표 → 주소) |
| `GET /api/address2coord` | 카카오 키워드 검색 API 프록시 (주소/지역명 → 좌표) |

**public/index.html** — 단일 파일 SPA. HTML/CSS/Vanilla JS로 구성되며 별도 빌드 없음. 항공편 조회, GPS 위치, 카카오맵 길찾기, T1 탑승구 경로 안내 UI 포함.

**public/wayfinding.html** — T1 탑승구 경로 안내 지도 전용 페이지. index.html에서 iframe으로 임베드.

## 외부 API

- **공공데이터포털** (`apis.data.go.kr/B551177/statusOfAllFltDeOdp`) — 인천공항 출발편 조회. `passengerOrCargo=P`, `searchdtCode=S` 기본값.
- **카카오 로컬 API** (`dapi.kakao.com`) — coord2address(좌표→주소), keyword 검색(주소→좌표). `Authorization: KakaoAK {key}` 헤더 필요.

## 인천공항 좌표

- T1: `lat 37.4491, lng 126.4505`
- T2: `lat 37.4690, lng 126.4512`
