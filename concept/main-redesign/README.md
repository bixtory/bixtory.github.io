# Bixtory 메인 리디자인 시안

같은 브랜드 철학을 서로 다른 구도와 표현으로 풀어낸 두 메인 페이지 시안입니다.

| 시안 | 표현 방향 | 열기 |
| --- | --- | --- |
| A · 시간의 지층 | 어두운 전시 공간과 입력에 반응하는 흔적 | [독립 미리보기](preview-a.html) |
| B · 장면의 아카이브 | 흑백 사진, 명조체와 편집 지면 | [독립 미리보기](preview-b.html) |

독립 미리보기는 스타일, 스크립트와 이미지를 파일 안에 포함합니다.
두 파일을 같은 폴더에 두고 브라우저로 열면 상단에서 시안을 전환할 수 있습니다.
서체는 실행 환경에 설치된 글꼴을 사용합니다.

## 소스와 갱신

- `strata.html`, `strata.css`, `strata.js`: A안의 구성과 흔적 체험.
- `archive.html`, `archive.css`: B안의 구성과 사진 조판.
- `common.css`: 비교 메뉴, 공통 초기화와 접근성 표시.
- `build-previews.py`: 두 독립 미리보기를 다시 만드는 도구.

독립 미리보기는 위 소스에서 생성합니다.
소스를 수정한 뒤 이 폴더에서 다음 명령을 실행합니다.
패키징 도구에는 Python과 Pillow가 필요합니다.

```sh
python build-previews.py . .
```

프로젝트 루트에서 HTTP 미리보기를 열 때는 기존 실행 방식을 사용합니다.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

`/concept/main-redesign/preview-a.html` 또는 `preview-b.html`을 엽니다.

## 이미지 출처

두 사진은 이번 시안용으로 기본 이미지 생성 도구에서 생성했습니다.
실제 사용자 기록이나 서비스에서 수집한 사진을 나타내지 않습니다.
원본 생성 지시는 [이미지 생성 지시](image-prompts.md)에 보관합니다.

| 원본 | 웹용 파생 파일 | 장면 |
| --- | --- | --- |
| `archive-window.png` | `archive-window.webp` | 빗방울 맺힌 창가와 유리잔 |
| `archive-street.png` | `archive-street.webp` | 비가 지난 골목과 발걸음 |

PNG는 생성 원본이며 WebP는 화면 전송을 위한 파생 파일입니다.
파생 파일은 구도와 크기를 유지하고 저장 형식만 바꿉니다.
