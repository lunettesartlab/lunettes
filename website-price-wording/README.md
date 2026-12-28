# 홈페이지 워크샵 가격 문구 수정안 (2026-12-29)

상태: **홈 화면(3번)을 뺀 7곳을 2026-12-29 라이브에 반영했다.** 저장된 본문이 `updated/`와 글자까지 같은 것을 확인했다.
홈 화면은 라이브 테마에 공개 전 수정이 남아 있어 아직 예전 문구다.
되돌리기: `backup-2026-12-29/`의 본문을 해당 페이지에 다시 넣는다. 예전 화면 파일(v17, merged-v5)은 Shopify에도 남아 있다.
기준 문구: "$330 per person for your frame, plus lenses from $100. Every pair is finished with lenses: non-prescription from $100, prescription quoted in store."

## 1. 워크샵 페이지 /pages/make-your-own-glasses
| 위치 | 지금 | 수정안 |
|---|---|---|
| 가격 카드 | Per person, frame only. Lenses are extra. | Per person for your frame, plus lenses from $100. Every pair is finished with lenses: non-prescription from $100, prescription quoted in store. |
| 첫 화면 버튼 아래 | AUD $330 · Tue & Sat | AUD $330 + lenses from $100 · Tue & Sat |
| 첫 화면 소개 글 | DIY Eyewear Making Workshop · AUD $330 | DIY Eyewear Making Workshop · AUD $330 + lenses from $100 |
| 폰 하단 예약 버튼 | AUD $330 | $330 + lenses |
| 렌즈 선택 칸 제목 (PC) | Lens extras | Choose your lenses |
| 장점 목록 | A frame sized to you from AUD $330, made with your own hands. | A frame sized to you for AUD $330, plus lenses from $100, made with your own hands. |
| 페이지 설명 | AUD $330, every Tuesday and Saturday. | AUD $330 per person for your frame, plus lenses from $100. Every Tuesday and Saturday. |

수정본 파일: `lal-diy-workshop-page-v18.js` (라이브 적용, 이전은 v17)

## 2. 워크샵 안내 페이지 /pages/diy-eyewear-making-workshop
| 위치 | 지금 | 수정안 |
|---|---|---|
| 소개 | costs AUD $330 per person, frame only. | costs AUD $330 per person for your frame, plus lenses from $100. |
| FAQ 가격 답 | AUD $330 per person, frame only. Lenses are extra: non-prescription blue-light lenses are $100, non-prescription polarised lenses are $120, and prescription lenses are quoted in store. | AUD $330 per person for your frame, plus lenses from $100. Every pair is finished with lenses: non-prescription blue-light lenses are $100, non-prescription polarised lenses are $120, and prescription lenses are quoted in store. |

이 페이지는 별도 화면 파일(`lal-diy-workshop-merged-v6.js`, 이전은 v5)을 쓴다. 1번 표의 문구를 똑같이 바꿨고, 아래 한 줄도 맞췄다.
"Workshop fee: AUD $330 per person, frame only. Lenses are additional (see below)." → "Workshop fee: AUD $330 per person for your frame, plus lenses from $100. Every pair is finished with lenses (see below)."

## 3. 홈 화면 서비스 목록
| 지금 | 수정안 |
|---|---|
| $330 / Frame only | $330 / Plus lenses from $100 |

## 4. 회사 정보 페이지 /pages/lunettes-art-lab-facts
| 지금 | 수정안 |
|---|---|
| AUD $330 per person, frame only. | AUD $330 per person for your frame, plus lenses from $100. Every pair is finished with lenses. |

## 5. 눈 검사 페이지 /pages/optometrist-surryhills-eye-test
| 지금 | 수정안 |
|---|---|
| AUD $330 payable when you book, covering the workshop and frame. | AUD $330 payable when you book, covering the workshop and your frame, plus lenses from $100. |

## 6. 블로그 3개
| 글 | 지금 | 수정안 |
|---|---|---|
| can-diy-glasses-have-prescription-lenses | The workshop fee covers the frame only. Lenses are extra: ... | The workshop is $330 per person for your frame, plus lenses from $100. Every pair is finished with lenses: ... |
| how-are-acetate-glasses-made | The workshop costs $330 per person, frame only. Lenses are extra: ... | The workshop costs $330 per person for your frame, plus lenses from $100. Every pair is finished with lenses: ... |
| gift-for-someone-who-has-everything | 위와 같음 | 위와 같음 |

"..." 뒤의 렌즈별 가격($100, $120, 매장 견적)은 그대로 둔다.
