# THE LAB JOURNAL: 이메일 마케팅 시작 계획

작성 2026-12-28. 홈페이지 하단 가입칸 이름이 이미 "The lab journal"이라 뉴스레터 이름도 그대로 썼다.

## 1. EDERA에서 확인한 것
근거: EDERA가 2026-11-10에 보낸 트렁크쇼 초대 메일, 그 초안 이미지, 발송 일정 메일. 평소 뉴스레터와 홈페이지 가입 흐름은 보지 못했다.

| EDERA 방식 | LUNETTES 적용 |
|---|---|
| 한 통에 한 가지 이야기, 버튼 하나(RSVP) | 그대로 따른다 |
| 큰 사진 한 장, 넓은 여백, 짧은 글 | 그대로, 사진은 매장 작업대 실제 사진 |
| 대표 이름으로 보내는 편지("Warm regards, Kelly Battisti") | Ricky 이름으로 마무리 |
| 제목 "A private invitation from Edera Eyewear" | 행사 초대 메일에 같은 형식 |
| 행사 18일 전, 10일 전, 3일 전 3회 발송(11/10, 18, 25 → 11/28) | 행사 때 같은 간격 |
| 본문 전체가 이미지 한 장 | **따르지 않는다.** 이미지가 차단되면 내용이 안 보여서 실제 글자로 쓴다 |
| Klaviyo 사용 | 이미 결제 중인 Brevo를 쓴다 |

## 2. 만든 이메일
| 파일 | 용도 | 제목 |
|---|---|---|
| `01-lab-journal-january-2027.html` | 1호(워크샵) | A seat at the bench on Riley Street |
| `02-welcome.html` | 가입 직후 환영 메일 | Welcome to The Lab Journal |
| `03-private-invitation-template.html` | 행사 초대 틀, [ ] 칸을 채워 사용 | A private invitation from LUNETTES ART LAB |

미리보기는 `previews/` 폴더에 있다.

### 새 컨셉 시안: "What happens in the lab?" (2026-12-29, Ricky가 홈페이지 가입칸으로 제시)
매호 질문 하나를 작업대로 가져가 알아낸 것을 보낸다. 가입칸 그림(footer-acetate-lab)과 navy, gold를 그대로 쓴다. 2026-12-29 Brevo 1호 초안(캠페인 11, 제목 포함)과 환영 메일 템플릿(12)을 이 버전으로 바꿨다. 01, 02 파일은 이전 버전이다.

| 파일 | 제목 |
|---|---|
| `01b-lab-concept-january-2027.html` | How does a flat sheet of acetate become a frame? |
| `02b-welcome-lab-concept.html` | What happens in the lab? |

매호 순서: 그림과 질문 → 짧은 답 → 작업 순서(What happens in the lab) → 직접 해보기나 예약 버튼 하나 → 다음 호 질문(Next in the lab)

## 3. 보내기 전에 풀 문제 (Brevo, 2026-12-28 기준)
- **이메일 크레딧이 0이다.** 12/12 연말 보험 메일이 500통에서 멈춘 이유다. 1,964명이 받지 못했다. 현재 이용 기간은 2027-01-01에 끝난다.
- **그 메일을 다시 켜지 않는다.** "31 Dec" 내용이라 1월에 나가면 틀린 안내가 된다.
- **500통 중 44통(8.8%)이 없는 주소로 반송됐고 29명이 수신 거부했다.** Optomate 명단은 정리한 뒤 나눠 보낸다.

## 4. 누구에게 보내나
| Brevo 명단 | 받을 수 있는 인원 | 판단 |
|---|---|---|
| #4 pushowl-synced-contacts | 75 | 1호를 먼저 보낸다. 홈페이지 가입자 명단으로 보이나 [확인 필요] |
| #10 Optomate patients, email marketing OK | 2,465 | 1호 결과가 괜찮으면 500명씩 |
| #11 Repair & fitting customers | 270 (수신 거부 포함) | 마케팅 동의 여부 [확인 필요] |
| #2, #8, #9 (2024년 GNSR 고객 등) | 1,544 (수신 거부 포함) | 보내지 않는다. 다른 상호 고객이라 동의가 불분명하다 |

## 5. 첫 석 달
| 시기 | 내용 |
|---|---|
| 1월 12일(화) 오전 10시 | 1호: 워크샵 |
| 2월 9일(화) | 2호: 코받침 한쪽만 아픈 이유 |
| 3월 9일(화) | 3호: 렌즈 색(Blush Tint) 고르기 |
| 행사가 있을 때 | 초대 메일 3회(18일, 10일, 3일 전). 그달 편지는 쉰다 |

보는 숫자: 클릭, 워크샵 예약, 수신 거부(1% 아래 유지), 반송(2% 아래 유지). 기준값은 일반적인 권장선이다.

## 6. [확인 필요]
- 워크샵 가격 "$330 per person for your frame, plus lenses from $100", 화·토 10:30am~4pm이 1월에도 맞는지 (홈페이지 at a Glance 페이지 기준)
- 환영 메일의 "About once a month" 약속
- 홈페이지 가입자가 Brevo #4 명단에 자동으로 들어오는지. 확인돼야 환영 메일을 자동으로 보낼 수 있다
