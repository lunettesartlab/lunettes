# The brass lunetier

매장 카운터의 황동 안경사 조각상이 안내하는 5문항 상담 페이지입니다. 답할 때마다 안내자가 치수를 재고, 그리고, 톱질하고, 완성한 안경을 써 봅니다.

- `index.html`: 페이지 틀
- `app.js`: 질문, 문구, 추천 점수, 예약 링크. 라이브 `/pages/find-your-fit`의 점수표와 같으므로 한쪽을 바꾸면 다른 쪽도 바꿉니다.
- `stage.js`: 장면 그림을 불러와 부드럽게 바꾸는 코드
- `assets/scenes/`: 과슈 그림. 안내자는 안경을 쓰지만 눈은 그리지 않습니다. 결과 화면은 `wear-모양-색.webp` 16장 중 손님이 고른 안경을 보여 줍니다. 구도가 모두 같아야 장면이 자연스럽게 이어지므로, 새 그림은 기존 그림을 참고 이미지로 넣어 만듭니다.
- `style.css`: 디자인 규칙(Playfair 대문자, Lato, 정해진 8가지 색)

아직 연결되지 않은 것: 결과 이메일. `app.js`의 `PLAN_ENDPOINT`가 비어 있으면 아무것도 보내지 않고 화면에 미리보기라고 알립니다.

## Shopify

`shopify/page.brass-lunetier.liquid`은 `templates/`에, 나머지는 이름 앞에 `lal-bl-`을 붙여 `assets/`에 넣습니다(`stage.js` → `lal-bl-stage.js`, `assets/scenes/intro.webp` → `lal-bl-intro.webp`). `style.css`를 바꾸면 글꼴 경로만 다른 `shopify/lal-bl.css`도 함께 바꿉니다.
