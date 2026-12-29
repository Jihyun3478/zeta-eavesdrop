import { expect, it } from 'vitest';

import { enlargePhotoUrl } from './zetaPhoto';

it('주소에 너비가 있으면 너비만 크게 바꾼다', () => {
  // given
  const photoUrl = 'https://image.example.com/profile-image/a.png?w=64&q=75&f=webp';

  // when
  const enlarged = enlargePhotoUrl(photoUrl);

  // then
  expect(enlarged).toBe('https://image.example.com/profile-image/a.png?w=384&q=75&f=webp');
});

it('너비가 없는 주소나 빈 주소는 그대로 둔다', () => {
  // given
  const photoUrls = ['https://image.example.com/profile-image/a.png', ''];

  // when
  const enlarged = photoUrls.map(enlargePhotoUrl);

  // then
  expect(enlarged).toEqual(photoUrls);
});
