# 🧬 Molecular Journey — DNA → mRNA → Protein → Proteoform

생명의 정보 흐름을 눈으로 보고 손으로 만지며 배우는 **인터랙티브 웹 교육 자료**.

Francis Crick이 제안한 **중심 원리(Central Dogma)** 부터, 최근 연구에서 중요하게 다뤄지는 **프로테오폼(Proteoform)** 까지 한 페이지에서 체험할 수 있습니다.

---

## ✨ 주요 기능

| 챕터 | 설명 | 인터랙션 |
|------|------|----------|
| **0. 개요** | 중심 원리 한눈에 보기 + 숫자로 보는 게놈 | 단계별 점프 버튼 |
| **1. DNA** | 이중 나선 구조와 염기쌍 원리 | 실시간 서열 입력 · 3가지 시각화 전환 · GC%·Tm 계산 |
| **2. mRNA** | 전사 과정 애니메이션 | 재생/속도 조절 · RNA 중합효소 이동 · DNA↔mRNA 비교표 |
| **3. Protein** | 번역과 리보솜의 작동 | 코돈 단위 애니메이션 · 직접 코돈 조합해 보기 |
| **4. Proteoform** | 하나의 유전자, 수많은 얼굴 | 5가지 변형 스위치 · 실시간 ID/질량/상태 변화 |
| **퀴즈** | 개념 정리 5문항 | 즉시 피드백 · 점수 계산 |

---

## 🚀 실행 방법

별도의 빌드나 서버 설정이 필요 없는 **순수 HTML/CSS/JS** 프로젝트입니다.

```bash
# 1. 저장소 클론
git clone https://github.com/qutechoi/0424_proteoform.git
cd 0424_proteoform

# 2. 바로 실행 (가장 간단)
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows

# 또는 로컬 서버를 띄워서 보기
python3 -m http.server 8000
# → http://localhost:8000
```

> Canvas와 몇 가지 최신 CSS를 쓰기 때문에 **Chrome / Safari / Edge / Firefox 최신 버전**에서 잘 보입니다.

---

## 📁 파일 구조

```
0424_proteoform/
├── index.html      # 페이지 마크업
├── styles.css      # 디자인 시스템 · 애니메이션
├── script.js       # DNA·전사·번역·PTM·퀴즈 로직
├── README.md       # 이 파일
└── FOR_Qute.md     # 프로젝트 상세 해설 (한국어)
```

---

## 🧠 학습 포인트

- **왜 GC 함량이 중요한가**: G-C 쌍은 수소결합이 3개, A-T는 2개. GC가 높을수록 DNA가 더 안정적이고 녹는점(Tm)이 높습니다.
- **왜 T가 U로 바뀌는가**: RNA는 T 대신 U를 사용합니다. U는 에너지적으로 저렴하지만 돌연변이에 약해 장기 저장소로는 부적합 → DNA가 저장 담당.
- **왜 Proteoform이 중요한가**: 인간 유전자는 ~20,000개이지만, 프로테오폼은 수백만 개로 추정됩니다. 질병의 실제 원인은 대개 특정 프로테오폼에 있습니다.

---

## 🎨 디자인 철학

- **Deep space + neon bio** 팔레트: 각 분자에 고유 컬러(A=pink, T=cyan, G=yellow, C=green, U=soft pink).
- **텍스트보다 인터랙션**: 설명만 읽으면 잊지만, 손으로 만지면 기억에 남습니다.
- **비유로 이해하기**: 단백질을 배우, 프로테오폼을 "의상 갈아입은 같은 배우"로 설명합니다.

---

## 📜 라이선스

MIT License — 교육용으로 자유롭게 활용하세요.

---

## 🙌 기여

이슈 · PR 환영합니다. 특히:
- 더 재미있는 비유
- 추가 인터랙션 아이디어
- 번역 오류 / 생물학적 부정확성 지적

**배우는 사람에게 덜 무섭고, 더 경이로운 생물학을 만드는 데 함께해 주세요.** 🌱
