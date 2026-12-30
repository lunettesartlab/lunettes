# Find Your Fit, hosted by the brass lunetier

매장 카운터의 황동 안경사 조각상이 안내하는 Find Your Fit 문진입니다. 홈 배너의 FIND MY SOLUTION 버튼이 이 페이지로 오며, 인사 화면 없이 첫 질문이 바로 나옵니다. 고민에 따라 질문 2~7개를 묻고, 맞는 서비스와 이유, 예약 버튼을 보여 줍니다.

- `index.html`: 페이지 틀
- `quiz.js`: 질문, 조건, 추천 점수, 이유. 라이브 `find-your-fit.js`에서 그대로 옮겼습니다.
- `app.js`: 화면 흐름, 안내자의 말, 서비스 문구, 예약 링크
- `stage.js`: 장면 그림을 불러와 부드럽게 바꾸는 코드
- `assets/scenes/`: 과슈 그림 12장. 안내자는 안경을 쓰지만 눈은 그리지 않습니다. 구도가 모두 같아야 하므로 새 그림은 기존 그림을 참고 이미지로 넣어 만듭니다.
- `style.css`: 디자인 규칙(Playfair 대문자, Lato, 정해진 8가지 색)

"Send my answers"는 테마의 문의 양식(`fyf-contact`)으로 매장에 보냅니다. 손님에게 결과 이메일을 보내는 기능은 없습니다.

## Shopify

`shopify/page.find-your-fit.liquid`은 `templates/`에, 나머지는 이름 앞에 `lal-bl-`을 붙여 `assets/`에 넣습니다. 결과의 매장 안경 추천은 테마의 `fyf-recommend.js`를 씁니다. `style.css`를 바꾸면 글꼴 경로만 다른 `shopify/lal-bl.css`도 함께 바꿉니다. 예전 Find Your Fit은 `shopify/original/`에 보관합니다.
