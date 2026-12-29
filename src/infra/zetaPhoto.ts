// 제타의 사진 주소는 ...png?w=64&q=75처럼 끝나고, w가 받아 올 사진의 너비다.
const WIDTH_PARAM = 'w';

// 문에 보이는 크기의 세 배쯤 되고, 제타도 쓰는 너비다.
const DOOR_PHOTO_WIDTH = '384';

// 말풍선 옆의 작은 사진 주소를 문에 넣을 큰 사진 주소로 바꾼다.
export function enlargePhotoUrl(photoUrl: string): string {
  if (!URL.canParse(photoUrl)) {
    return photoUrl;
  }

  const url = new URL(photoUrl);
  if (!url.searchParams.has(WIDTH_PARAM)) {
    return photoUrl;
  }
  url.searchParams.set(WIDTH_PARAM, DOOR_PHOTO_WIDTH);
  return url.href;
}
