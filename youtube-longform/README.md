# 유튜브 롱폼

블로그 글 하나를 편안한 과슈 그림과 느긋한 내레이션으로 풀어 주는 시리즈.

- 그림체: `style.jpg`. 남색, 크림색, 정원 초록의 차분한 과슈. 정해진 캐릭터는 없고, 그림은 항상 **그 순간 말하는 내용**을 보여준다.
- 그림 만들기: Higgsfield `gpt_image_2_6`, 16:9, 2k, high. `style.jpg`를 참고 그림으로 넣는다. 한 편에 15~17장.
- 목소리: Higgsfield `elevenlabs_v4`, Callum(`858499d9-fef5-40e1-bc29-b4dc661dc283`), stability 0.6. 모든 편에서 같게 한다.
  문장 앞에 `[relaxed, warm, unhurried, soft Australian accent]`, 쉬는 곳에 `[pause]`를 넣는다. 한 번에 8개까지만 돌아간다.
- 음악: 가사 없는 잔잔한 피아노와 기타를 아주 작게 깐다.
- 편집: `episodes/<편>/episode.py`에 문장, 그림, 화면 글자를 적고, `img/`, `mp3/`, `music.mp3`가 있는 작업 폴더에서 `build.sh`를 실행한다. `build.sh python3 still`은 장면 미리보기만 만든다.
- 필요한 것: ffmpeg, Python의 numpy, opencv-python-headless, pillow, soundfile.
- 그림, 소리, 영상 파일은 저장소에 넣지 않는다.

## 올리기 전에 볼 것

- 그림이 말하는 내용과 맞는지 (개수, 좌우, 좁다와 넓다)
- 손가락, 안경다리, 렌즈 개수
- 화면 글자의 철자
- 적십자 표시와 다른 브랜드 로고가 없는지
