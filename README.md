# Bixtory

빅스토리의 메인 페이지와 디자인 콘셉트를 제공하는 정적 사이트입니다.

- [메인 페이지](index.html)
- [수묵화 콘셉트](concept/ink-brush/)
- [인터랙티브 로그인 콘셉트](concept/interactive-login-mascot/)

## 로컬 미리보기

Python이 설치된 환경에서 저장소 루트를 기준으로 실행합니다.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

브라우저에서 `http://127.0.0.1:8000/`을 엽니다.
수묵화 콘셉트는 `/concept/ink-brush/`에서 확인할 수 있습니다.

## 메인 페이지 수정

본문과 화면 구조는 `index.html`에서 수정합니다.
스타일은 `assets/css/landing.css`에서 수정합니다.
작은 조각이 쌓여 브랜드 심볼을 이루는 모션은 `assets/js/landing.js`에서 관리합니다.
움직임 줄이기를 켜면 완성된 심볼을 바로 표시합니다.
[이전 디자인 시안](concept/main-refinement/preview.html)은 별도로 열어 볼 수 있습니다.
