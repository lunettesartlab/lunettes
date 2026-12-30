# 유튜브 롱폼

블로그 글 하나로 긴 영상(가로, 3~4분)과 쇼츠(세로, 1분 이내)를 함께 만드는 시리즈. 쇼츠 설명란의 링크는 눌러도 열리지 않으므로, 글로 보내는 링크는 긴 영상에 둔다.

- 그림체: `style.jpg`. 블로그 글 속 그림과 같은 남색 올림머리, 노란 깃, 크림색 종이의 과슈. **눈, 눈썹, 입을 그리지 않는다.** 앞모습에는 코도 그리지 않는다.
- 그림은 항상 **그 순간 말하는 내용**을 보여준다. 글에 이미 있는 그림을 먼저 쓰고, 없는 장면만 새로 그린다.
- 그림 만들기: Higgsfield `gpt_image_2_6`, 16:9, 2k, high. `style.jpg`를 참고 그림으로 넣는다. 같은 그림을 세로 쇼츠에도 쓴다.
- 목소리: Higgsfield `elevenlabs_v4`, Callum(`858499d9-fef5-40e1-bc29-b4dc661dc283`), stability 0.6. 모든 편에서 같게 한다.
  문장 앞에 `[relaxed, warm, unhurried, soft Australian accent]`, 쉬는 곳에 `[pause]`를 넣는다. 한 번에 8개까지만 돌아간다.
- 음악: 가사 없는 잔잔한 피아노와 기타를 아주 작게 깐다.
- 편집: `episodes/<편>/episode.py`에 문장, 그림, 화면 글자를 적고, `img/`, `mp3/`, `music.mp3`가 있는 작업 폴더에서 `build.sh`를 실행한다. `build.sh python3 still`은 장면 미리보기만 만든다.
- 쇼츠: `short_episode.py`를 같은 작업 폴더에 두고 소리는 `smp3/`에 넣어 `short.py`를 실행한다. `short.py still`은 미리보기만 만든다.
- 필요한 것: ffmpeg, Python의 numpy, opencv-python-headless, pillow, soundfile.
- 그림, 소리, 영상 파일은 저장소에 넣지 않는다.

## 올리기 전에 볼 것

- 그림이 말하는 내용과 맞는지 (개수, 좌우, 좁다와 넓다)
- 얼굴에 눈이나 입이 생긴 장면이 없는지
- 손가락, 안경다리, 렌즈 개수
- 화면 글자의 철자
- 적십자 표시와 다른 브랜드 로고가 없는지
