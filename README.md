# ✈ Go Airport

인천국제공항 출발 항공편 조회 및 공항 이동 안내 서비스입니다.
실시간 항공편 정보 조회, GPS 기반 현재 위치 인식, 카카오맵 길찾기 연동, T1 탑승구 경로 안내 기능을 제공합니다.

**배포 주소:** https://goairport-71161838009.asia-northeast3.run.app

---

## 주요 기능

### 항공편 조회
- 출발 날짜·시간 범위·목적지·항공사·항공편명 기반 실시간 조회
- 공공데이터포털 인천공항 출발 운항정보 API 사용
- 예정 출발 시각 메인 표시, 변경된 실제 출발 시각 별도 표시
- 정시/지연/취소 상태 배지 표시

### 항공편 상세 정보
- 터미널(T1/T2/탑승동), 탑승구, 체크인 카운터
- 출국 단계별 안내 (체크인 → 출국심사 → 보안검색 → 탑승구 이동 → 탑승)
- AREX 공항철도 소요시간 안내 (서울역 → T1 약 43분 / T2 약 51분)

### GPS 현재 위치 연동
- 브라우저 Geolocation API로 현재 위치 수집
- 카카오 로컬 API(coord2address)로 좌표 → 주소 자동 변환
- 기본 위치(서울시 종로구 효자로 23)로 초기화 가능

### 카카오맵 길찾기
- 현재 위치 → 인천공항(T1/T2) 자동차·대중교통 길찾기 링크 생성
- 카카오맵에서 출발지·목적지가 세팅된 상태로 열림

### T1 탑승구 경로 안내 (Wayfinding)
- T1 터미널 전용 기능 (게이트 5~50번)
- 출국장(1~5번) 선택 후 지도에서 탑승구까지의 경로 표시
- 출국장 기본값: 3번 (변경 가능)
- T2·탑승동의 경우 인천공항 공식 지도 링크 제공

---

## 기술 스택

| 구분 | 기술 |
|------|------|
| 백엔드 | Node.js 20, Express |
| 프론트엔드 | HTML/CSS/Vanilla JS (ES6+) |
| 외부 API | 공공데이터포털, 카카오 로컬 API, 카카오맵 |
| 배포 | Google Cloud Run, Docker |

---

## 시작하기

### 사전 요구사항
- Node.js 20+
- 공공데이터포털 서비스키 ([발급 링크](https://www.data.go.kr/data/15140153/openapi.do))
- 카카오 REST API 키 (선택, GPS 주소 변환용) ([발급 링크](https://developers.kakao.com))

### 로컬 실행

```bash
# 의존성 설치
npm install

# 환경변수 설정
cp .env.example .env   # .env 파일 편집

# 서버 실행
node server.js
```

브라우저에서 http://localhost:3000 접속

---

## 환경변수

`.env` 파일에 아래 값을 설정합니다.

| 변수명 | 필수 | 설명 |
|--------|------|------|
| `SERVICE_KEY` | 필수* | 공공데이터포털 항공편 조회 Decoding 서비스키 |
| `KAKAO_REST_KEY` | 선택 | 카카오 로컬 API 키 (GPS 좌표→주소 변환) |
| `PORT` | 선택 | 서버 포트 (기본값: 3000) |

> `SERVICE_KEY`는 서버에 없으면 브라우저 UI에서 입력 가능합니다.
> `KAKAO_REST_KEY` 미설정 시 GPS 좌표(위도/경도)로만 표시됩니다.

---

## API 엔드포인트

| 엔드포인트 | 설명 |
|-----------|------|
| `GET /api/config` | 서버 환경변수 키 설정 여부 반환 |
| `GET /api/flights` | 인천공항 출발 항공편 조회 (공공데이터 프록시) |
| `GET /api/geocode?lat=&lng=` | GPS 좌표 → 주소 변환 (카카오 로컬 API 프록시) |

---

## Cloud Run 배포

```bash
# 빌드 및 배포
gcloud run deploy goairport \
  --source . \
  --region asia-northeast3 \
  --platform managed \
  --allow-unauthenticated

# 환경변수 주입
gcloud run services update goairport \
  --region asia-northeast3 \
  --set-env-vars "SERVICE_KEY=...,KAKAO_REST_KEY=..."
```

---

## 파일 구조

```
goairport/
├── server.js              # Express 서버 (API 프록시)
├── Dockerfile             # Cloud Run 배포 설정
├── package.json
├── .env                   # 환경변수 (로컬 전용, git 제외)
└── public/
    ├── index.html         # 메인 앱 (HTML/CSS/JS)
    └── wayfinding.html    # T1 탑승구 경로 안내 지도 (iframe)
```
