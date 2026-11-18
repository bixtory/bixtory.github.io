# 기존 이미지 자료

메인 페이지의 사진 아카이브에는 창가와 골목을 담은 두 장의 WebP를 사용한다.
두 파일은 [디자인 시안](../../concept/main-redesign/)의 사진을 그대로 복사한 것이다.
촬영 장면과 구도는 [이미지 생성 지시](../../concept/main-redesign/image-prompts.md)에서 확인할 수 있다.
아래 변환 정보는 기존 배경·소개 이미지의 출처를 설명한다.

## 재생성

Pillow의 `Image.open`으로 PNG를 읽고 RGB로 변환한다.
`save`에 `format="WEBP"`, `quality=80`, `method=6`을 지정한다.
변환 후 원본과 화면 내용을 대조하고 브라우저의 실제 표시를 확인한다.

| 원본 | 파생 파일 |
| --- | --- |
| `bg-hero.png` | `bg-hero.webp` |
| `img-philosophy.png` | `img-philosophy.webp` |
| `img-trust.png` | `img-trust.webp` |

## 변환에 사용한 원본 SHA-256

```text
bg-hero.png
1081a8b2259cbeab1be1cb08152375e7610edbe28800b42c365e3de10de3b8c1

img-philosophy.png
a8523101fa9e7e4d0169eb5355627a19ca33a8c9c215c4f23940fdcd0af8fbe7

img-trust.png
2ebdcde98141f11d98bbfaf2a9d6633c678584241d3451daf0272760e6ae2690
```
