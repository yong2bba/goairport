require('dotenv').config();
const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ENV_KEY       = process.env.SERVICE_KEY   || '';
const KAKAO_REST_KEY = process.env.KAKAO_REST_KEY || '';

app.use(express.static(path.join(__dirname, 'public')));

// 서버에 환경변수 키가 있는지 프론트엔드에 알려주는 엔드포인트
app.get('/api/config', (_req, res) => {
  res.json({ hasServerKey: !!ENV_KEY, hasKakaoKey: !!KAKAO_REST_KEY });
});

// 카카오 로컬 API 프록시 — 좌표 → 주소 (coord2address)
// REST 키를 서버에서만 보관하고 클라이언트에 노출하지 않음
app.get('/api/geocode', async (req, res) => {
  const key = KAKAO_REST_KEY;
  if (!key) return res.status(503).json({ error: 'KAKAO_REST_KEY가 서버에 설정되지 않았습니다.' });

  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat, lng 파라미터가 필요합니다.' });

  try {
    // Kakao Local API: coord2address
    // https://developers.kakao.com/docs/latest/ko/local/dev-guide#coord-to-address
    const r = await axios.get('https://dapi.kakao.com/v2/local/geo/coord2address.json', {
      params: { x: lng, y: lat },                       // x=경도, y=위도
      headers: { Authorization: `KakaoAK ${key}` },
      timeout: 5000,
    });
    const doc = r.data?.documents?.[0];
    if (!doc) return res.status(404).json({ error: '주소를 찾을 수 없습니다.' });
    // 도로명 우선, 없으면 지번
    const address = doc.road_address?.address_name || doc.address?.address_name || '';
    res.json({ address });
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({ error: '주소 변환 실패', detail: err.response?.data || err.message });
  }
});

// 인천공항 출발 항공편 조회 프록시
app.get('/api/flights', async (req, res) => {
  const key = ENV_KEY || req.query.serviceKey;
  if (!key) return res.status(400).json({ error: '서비스키가 필요합니다.' });

  const {
    searchDate,
    searchdtCode = 'S',
    searchFrom,
    searchTo,
    flightId,
    airportCode,
    passengerOrCargo = 'P',
    numOfRows = 100,
    pageNo = 1,
  } = req.query;

  const params = {
    serviceKey: key,
    searchdtCode,
    passengerOrCargo,
    type: 'json',
    numOfRows: String(numOfRows),
    pageNo: String(pageNo),
  };

  if (searchDate)  params.searchDate  = searchDate;
  if (searchFrom)  params.searchFrom  = searchFrom;
  if (searchTo)    params.searchTo    = searchTo;
  if (flightId)    params.flightId    = flightId.toUpperCase();
  if (airportCode) params.airportCode = airportCode.toUpperCase();

  try {
    const response = await axios.get(
      'http://apis.data.go.kr/B551177/statusOfAllFltDeOdp/getFltDeparturesDeOdp',
      { params, timeout: 10000 }
    );
    res.json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({ error: '항공편 조회 실패', detail: err.response?.data || err.message });
  }
});

// 주소/지역명 → 좌표 (Kakao 키워드 검색 API)
app.get('/api/address2coord', async (req, res) => {
  const key = KAKAO_REST_KEY;
  if (!key) return res.status(503).json({ error: 'KAKAO_REST_KEY가 서버에 설정되지 않았습니다.' });

  const { query } = req.query;
  if (!query) return res.status(400).json({ error: 'query 파라미터가 필요합니다.' });

  try {
    const r = await axios.get('https://dapi.kakao.com/v2/local/search/keyword.json', {
      params: { query, size: 1 },
      headers: { Authorization: `KakaoAK ${key}` },
      timeout: 5000,
    });
    const doc = r.data?.documents?.[0];
    if (!doc) return res.status(404).json({ error: '장소를 찾을 수 없습니다.' });
    res.json({
      name: doc.place_name || query,
      lat: parseFloat(doc.y),
      lng: parseFloat(doc.x),
    });
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({ error: '주소 검색 실패', detail: err.response?.data || err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n✈  Go Airport 서버 실행 중: http://localhost:${PORT}`);
  console.log(`   항공편 서비스키: ${ENV_KEY        ? '.env에서 로드됨' : '브라우저에서 입력 필요'}`);
  console.log(`   카카오 REST 키:  ${KAKAO_REST_KEY ? '.env에서 로드됨' : '미설정 — GPS 주소 변환 비활성'}\n`);
});
