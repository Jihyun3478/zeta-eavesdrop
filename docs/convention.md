# 코드 컨벤션

가치가챠 팀에서 함께 쓰던 컨벤션에 객체지향 원칙을 더해, 문틈에 맞게 정리했습니다. 커밋 규칙은 `CLAUDE.md`에 있습니다.

참고한 문서는 맨 아래 [출처](#출처)에 모아 두었습니다. 참고한 문서 없이 새로 정한 규칙에는 **(직접 정함)** 이라고 적었습니다.

## 1. 형식

| 항목 | 기준 |
| --- | --- |
| 세미콜론 | 항상 붙인다 |
| 따옴표 | 작은따옴표를 쓴다 |
| 들여쓰기 | 스페이스 두 칸으로 하고, 탭은 쓰지 않는다 |
| 한 줄 길이 | 120자를 넘기지 않는다 |
| 중괄호 | `if`, `for`, `while`에서 생략하지 않는다 |

import는 아래 순서로 묶습니다. 같은 묶음 안에서는 대소문자를 구분하지 않고 알파벳순으로 정렬합니다.

1. Node.js 내장 모듈
2. React와 React DOM
3. 외부 패키지
4. `@/`로 시작하는 절대경로
5. 상대경로

## 2. 이름

| 대상 | 규칙 | 예시 |
| --- | --- | --- |
| 컴포넌트 파일 | `PascalCase`로 쓴다 | `Door.tsx` |
| 그 밖의 파일과 폴더 | `camelCase`로 쓴다 | `eavesdropScene.ts` |
| 클래스 | 명사를 `PascalCase`로 쓴다 | `EavesdropScene` |
| 함수와 메서드 | 동사로 시작한다 | `hearNext()` |
| boolean | `is`, `has`, `can`으로 시작한다 | `isEmpty()` |
| 상수 | `UPPER_SNAKE_CASE`로 쓴다 | `MAX_QUOTE_LENGTH` |
| 배열 | 복수형으로 쓰고, 자료형 이름은 붙이지 않는다 | `speakers` (O), `speakerList` (X) |

- 메서드 이름에 객체 이름을 다시 넣지 않습니다. `speeches.countSpeeches()`가 아니라 `speeches.count()`라고 씁니다.
- 뜻이 분명하게 전해진다면 더 짧은 이름을 고릅니다.
- 함수는 한 가지 일만 합니다. 다른 값까지 바꾸는 함수라면 그 사실이 이름에서 보이게 합니다.
- 이벤트를 등록하는 메서드는 `chatLog.onSent()`처럼 `on`으로 시작합니다. **(직접 정함)**

**값을 가져오는 메서드**는 상황에 따라 이름을 다르게 짓습니다.

| 이름 | 언제 쓰는가 | 예시 |
| --- | --- | --- |
| `get` | 값이 반드시 있을 때 | `speeches.get(order)` |
| `find` | 값이 없을 수도 있을 때 | `findLastReply()` |
| `read` | 제타 화면처럼 바깥에서 읽어 올 때 | `chatInput.read()` |

**정적 팩토리 메서드**는 인자가 하나면 `from`, 둘 이상이면 `of`라고 짓습니다.

## 3. 계층

의존은 `presentation → application → domain` 방향으로만 흐릅니다.

| 폴더 | 맡은 일 | 하지 않는 일 |
| --- | --- | --- |
| `domain` | 대사와 장면의 상태, 문장 규칙을 다룬다 | React, `chrome`, DOM을 import하지 않는다 |
| `application` | 기능의 흐름을 이끌고, 바깥과 주고받을 인터페이스를 정한다 | 제타 화면의 선택자를 알지 못한다 |
| `infra` | 제타의 DOM을 실제로 읽고 쓴다 | 규칙을 판단하지 않는다 |
| `presentation` | 화면을 그리고 유저의 입력을 받는다 | 다음 상태를 스스로 정하지 않는다 |
| `entries` | 객체를 만들어 서로 연결한다 **(직접 정함)** | 로직을 넣지 않는다 |

## 4. 객체

- 생성자에서 빈 값이 없는지, 규칙에 맞는지 검사합니다. 그래서 잘못된 객체는 처음부터 만들어지지 않습니다.
- setter를 만들지 않습니다. 대신 무엇을 하는지 드러나는 이름의 메서드를 만듭니다.
- 상태를 꺼내서 바깥에서 판단하지 않고, 객체에게 일을 맡깁니다. (Tell Don't Ask, 생활체조 9)
- 배열에 규칙이 있으면 일급 컬렉션으로 감쌉니다. 원본 배열은 바깥으로 내보내지 않습니다. (생활체조 8)
- 바깥의 객체가 필요하면 생성자로 받습니다. (Constructor Injection)
- 규칙을 어기면 `InvalidSceneTransitionError`처럼 이유를 알 수 있는 이름의 예외를 던집니다.

```ts
// X: 상태를 꺼내서 바깥이 판단한다
if (scene.status === 'VEILED') {
  scene.status = 'HEARD';
}

// O: 객체가 스스로 판단한다
scene.hearAll();
```

### 메서드 순서

`static`, `public`, `private` 순서로 씁니다. `private` 메서드는 그것을 쓰는 `public` 메서드 바로 아래에 둡니다. 여러 메서드에서 함께 쓴다면 마지막 `public` 메서드 뒤에 둡니다.

### 객체지향 생활체조

이 원칙은 `domain`에 적용합니다. 원래 연습할 때 쓰려고 만든 엄격한 규칙이라, 그대로 지키면 오히려 코드가 복잡해지는 항목이 있습니다. 그런 항목은 지키는 범위를 줄였습니다.

| 원칙 | 문틈에서는 |
| --- | --- |
| 1. 한 메서드에서 들여쓰기는 한 단계만 한다 | 그대로 지킨다 |
| 2. `else`를 쓰지 않는다 | 그대로 지킨다. 조건에 맞으면 먼저 반환한다 |
| 3. 원시값과 문자열을 포장한다 | 규칙이 있는 값만 포장한다 |
| 4. 한 줄에 점을 하나만 찍는다 | 다른 객체의 속까지 파고드는 호출만 막는다. 배열 메서드는 이어서 써도 된다 |
| 5. 이름을 줄여 쓰지 않는다 | 그대로 지킨다 |
| 6. 엔티티를 작게 유지한다 | 클래스 하나가 한 가지 일만 맡게 한다 |
| 7. 인스턴스 변수를 셋 이상 두지 않는다 | 반드시 지키지는 않는다. 셋 이상이 되면 역할을 나눌 수 있는지 살펴본다 |
| 8. 일급 컬렉션을 쓴다 | 그대로 지킨다. `Speeches`가 그 예다 |
| 9. getter, setter, 프로퍼티를 쓰지 않는다 | setter는 만들지 않는다. 값을 꺼내는 메서드는 화면에 보여 줄 때만 만든다 |

## 5. TypeScript

- `any`와 `unknown`을 쓰지 않습니다. `catch`에서 오류 내용을 쓰지 않는다면 변수도 받지 않습니다.
- 타입 단언 `as`는 되도록 피합니다. 쓰지 않으면 코드가 지나치게 길어질 때만 쓰고, 그 이유를 설명합니다.
- 변하지 않는 값의 모양은 `type SceneStatus`처럼 `type`으로 씁니다. 구현이 바뀔 수 있는 약속은 `interface ChatLog`처럼 `interface`로 씁니다.

## 6. React

- 컴포넌트와 주요 로직은 함수 선언문으로 씁니다. 이벤트 핸들러와 배열 콜백은 화살표 함수로 씁니다.
- 객체 안의 메서드는 축약 문법으로 씁니다.
- Props 타입의 이름은 `DoorProps`처럼 짓고, 그 컴포넌트와 같은 파일에 둡니다.
- 같은 모양이 세 번 나오면 공통 컴포넌트로 떼어 냅니다.
- `export default` 대신 이름을 붙여 내보냅니다. 팀에서 아직 정하지 않은 부분이라 새로 정했습니다. **(직접 정함)**

```tsx
type DoorProps = {
  isOpen: boolean;
  onPress: () => void;
};

export function Door({ isOpen, onPress }: DoorProps) {
  const handlePointerDown = () => {
    onPress();
  };

  return <button data-open={isOpen} onPointerDown={handlePointerDown} />;
}
```

## 7. 그 밖의 규칙

- 뜻을 알기 어려운 숫자와 여러 번 나오는 문자열은 상수로 뺍니다.
- `console.log`를 남기지 않습니다.
- 주석은 되도록 쓰지 않습니다. 코드만 봐서는 알 수 없는 이유가 있을 때만 적습니다.

## 8. 테스트

- `domain`과 `application`은 반드시 테스트합니다.
- 모킹을 하지 않고, `FakeChatInput`처럼 인터페이스를 구현한 가짜 객체를 씁니다.
- 테스트 파일은 `speech.test.ts`처럼 이름 짓고, 테스트할 파일 바로 옆에 둡니다.
- 테스트 이름에는 어떤 상황에서 어떤 결과가 나오는지 한글로 씁니다. 본문은 `given / when / then`으로 나눕니다.
- 상태가 바뀌는 규칙은 되는 경우와 안 되는 경우를 모두 확인합니다. **(직접 정함)**

```ts
it('마지막 대사까지 들으면 HEARD가 된다', () => {
  // given
  const scene = createVeiledScene(1);

  // when
  scene.hearNext();

  // then
  expect(scene.isHeard()).toBe(true);
});
```

## 9. 팀 규칙과 다르게 정한 것

| 항목 | 팀 규칙 | 문틈 | 이유 |
| --- | --- | --- | --- |
| 들여쓰기 | BE는 네 칸, FE는 두 칸 | 두 칸 | TypeScript로 만들기 때문에 FE 규칙을 따랐다 |
| 파일 이름 | BE는 `kebab-case`, FE는 `camelCase` | FE와 같음 | 들여쓰기와 같은 이유다 |
| 스타일 | styled-component | `styles.css` | Shadow DOM에 넣기 쉽고, 라이브러리도 하나 줄어든다 |
| 테스트 도구 | Jest | Vitest | 따로 설정하지 않아도 TypeScript를 실행할 수 있다 |
| 인터페이스 위치 | `domain` | `application` | 입력창과 대화 목록은 도메인 규칙이 아니라 화면과 주고받는 약속이다 |

Controller, DTO, JPA, Lombok, Swagger, MSW, Storybook에 관한 규칙은 넣지 않았습니다. 문틈에는 해당하는 코드가 없기 때문입니다.

## 출처

| 출처 | 가져온 것 |
| --- | --- |
| [가치가챠 FE 코드 컨벤션](https://github.com/woowacourse-teams/2026-gachi-gacha/wiki/%5BFE%5D-%EC%BD%94%EB%93%9C-%EC%BB%A8%EB%B2%A4%EC%85%98) | 형식과 파일 이름, TypeScript와 React 규칙 |
| [가치가챠 BE 코드 컨벤션](https://github.com/woowacourse-teams/2026-gachi-gacha/wiki/%5BBE%5D-%EC%BD%94%EB%93%9C-%EC%BB%A8%EB%B2%A4%EC%85%98) | 계층 구조, 메서드의 이름과 순서, 객체를 검사하는 방법, 가짜 객체로 하는 테스트 |
| 객체지향 생활체조: Jeff Bay, "Object Calisthenics", 『The ThoughtWorks Anthology』(2008) / [박재성 님의 소개 글](https://www.theteams.kr/teams/7792/post/70628) | 객체를 작게 나누고, 스스로 판단하게 만드는 원칙 (4장) |
| [Tell Don't Ask](https://martinfowler.com/bliki/TellDontAsk.html), Martin Fowler | 상태를 묻지 않고 객체에게 일을 맡기는 원칙 |
| [Constructor Injection](https://martinfowler.com/articles/injection.html), Martin Fowler | 필요한 객체를 생성자로 받는 방법 |
