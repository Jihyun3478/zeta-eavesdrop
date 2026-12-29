import { describe, expect, it } from 'vitest';

import { EavesdropScene, InvalidSceneTransitionError } from './eavesdropScene';
import { Speech } from './speech';
import { Speeches } from './speeches';

function createSpeeches(count: number): Speeches {
  return Speeches.from(Array.from({ length: count }, () => Speech.of('도하', '방금 표정 봤어?')));
}

function createReadyScene(): EavesdropScene {
  const scene = new EavesdropScene();
  scene.prepare();
  return scene;
}

function createWaitingScene(): EavesdropScene {
  const scene = createReadyScene();
  scene.send(true);
  return scene;
}

function createVeiledScene(count: number): EavesdropScene {
  const scene = createWaitingScene();
  scene.receive(createSpeeches(count));
  return scene;
}

function createHeardScene(): EavesdropScene {
  const scene = createVeiledScene(1);
  scene.hearAll();
  return scene;
}

describe('문틈 버튼을 눌렀을 때', () => {
  it('평소에 누르면 READY가 된다', () => {
    // given
    const scene = new EavesdropScene();

    // when
    scene.prepare();

    // then
    expect(scene.getStatus()).toBe('READY');
  });

  it('이미 엿듣는 중이면 다시 준비할 수 없다', () => {
    // given
    const scene = createReadyScene();

    // when
    const prepareAgain = () => scene.prepare();

    // then
    expect(prepareAgain).toThrow(InvalidSceneTransitionError);
  });
});

describe('유저가 글을 보냈을 때', () => {
  it('엿듣기 문장이 담겨 있으면 WAITING이 된다', () => {
    // given
    const scene = createReadyScene();

    // when
    scene.send(true);

    // then
    expect(scene.getStatus()).toBe('WAITING');
  });

  it('엿듣기 문장을 지우고 보내면 IDLE로 돌아간다', () => {
    // given
    const scene = createReadyScene();

    // when
    scene.send(false);

    // then
    expect(scene.getStatus()).toBe('IDLE');
  });

  it('문틈을 켜지 않았으면 IDLE에 머문다', () => {
    // given
    const scene = new EavesdropScene();

    // when
    scene.send(true);

    // then
    expect(scene.getStatus()).toBe('IDLE');
  });

  it('대사가 가려져 있을 때 다른 글을 보내면 IDLE로 돌아간다', () => {
    // given
    const scene = createVeiledScene(2);

    // when
    scene.send(false);

    // then
    expect(scene.getStatus()).toBe('IDLE');
  });

  it('다 들은 뒤 조금 더 듣기를 보내면 다시 WAITING이 된다', () => {
    // given
    const scene = createHeardScene();

    // when
    scene.send(true);

    // then
    expect(scene.getStatus()).toBe('WAITING');
  });

  it('다 들은 뒤 다른 글을 보내면 IDLE로 돌아간다', () => {
    // given
    const scene = createHeardScene();

    // when
    scene.send(false);

    // then
    expect(scene.getStatus()).toBe('IDLE');
  });
});

describe('답변이 끝났을 때', () => {
  it('대사가 한 줄이라도 있으면 VEILED가 된다', () => {
    // given
    const scene = createWaitingScene();

    // when
    scene.receive(createSpeeches(1));

    // then
    expect(scene.getStatus()).toBe('VEILED');
  });

  it('대사가 없으면 IDLE로 돌아간다', () => {
    // given
    const scene = createWaitingScene();

    // when
    scene.receive(createSpeeches(0));

    // then
    expect(scene.getStatus()).toBe('IDLE');
  });

  it('기다리다가 닫았으면 답변이 와도 IDLE에 머문다', () => {
    // given
    const scene = createWaitingScene();
    scene.close();

    // when
    scene.receive(createSpeeches(1));

    // then
    expect(scene.getStatus()).toBe('IDLE');
  });
});

describe('답변이 만들어지는 동안', () => {
  it('첫 대사가 도착하면 끝나기를 기다리지 않고 VEILED가 된다', () => {
    // given
    const scene = createWaitingScene();

    // when
    scene.arrive(createSpeeches(1));

    // then
    expect(scene.getStatus()).toBe('VEILED');
  });

  it('도착한 줄을 다 들어도 답변이 끝나지 않았으면 다음 줄을 기다린다', () => {
    // given
    const scene = createWaitingScene();
    scene.arrive(createSpeeches(1));

    // when
    scene.hearNext();

    // then
    expect(scene.getStatus()).toBe('VEILED');
  });

  it('아직 오지 않은 줄은 들을 수 없다', () => {
    // given
    const scene = createWaitingScene();
    scene.arrive(createSpeeches(1));
    scene.hearNext();

    // when
    const hearNext = () => scene.hearNext();

    // then
    expect(hearNext).toThrow(InvalidSceneTransitionError);
  });

  it('대사가 더 도착해도 들은 만큼은 그대로 이어진다', () => {
    // given
    const scene = createWaitingScene();
    scene.arrive(createSpeeches(1));
    scene.hearNext();

    // when
    scene.arrive(createSpeeches(2));

    // then
    expect(scene.getHeardCount()).toBe(1);
  });

  it('다 들은 채로 답변이 끝나면 HEARD가 된다', () => {
    // given
    const scene = createWaitingScene();
    scene.arrive(createSpeeches(1));
    scene.hearNext();

    // when
    scene.receive(createSpeeches(1));

    // then
    expect(scene.isHeard()).toBe(true);
  });

  it('답변이 끝났을 때 들을 줄이 남아 있으면 VEILED에 머문다', () => {
    // given
    const scene = createWaitingScene();
    scene.arrive(createSpeeches(1));
    scene.hearNext();

    // when
    scene.receive(createSpeeches(2));

    // then
    expect(scene.getStatus()).toBe('VEILED');
  });

  it('한 번에 보기를 누르면 대사가 더 도착해도 HEARD에 머문다', () => {
    // given
    const scene = createWaitingScene();
    scene.arrive(createSpeeches(1));
    scene.hearAll();

    // when
    scene.arrive(createSpeeches(2));
    scene.receive(createSpeeches(3));

    // then
    expect(scene.isHeard()).toBe(true);
  });
});

describe('답변이 아직 끝나지 않았는지 물을 때', () => {
  it('기다리는 중이거나 만들어지는 중이면 끝나지 않은 것이다', () => {
    // given
    const waitingScene = createWaitingScene();
    const arrivingScene = createWaitingScene();
    arrivingScene.arrive(createSpeeches(1));

    // when
    const results = [waitingScene.isReplyPending(), arrivingScene.isReplyPending()];

    // then
    expect(results).toEqual([true, true]);
  });

  it('답변이 끝났거나 문틈을 닫았으면 기다리지 않는다', () => {
    // given
    const veiledScene = createVeiledScene(1);
    const closedScene = createWaitingScene();
    closedScene.close();

    // when
    const results = [veiledScene.isReplyPending(), closedScene.isReplyPending()];

    // then
    expect(results).toEqual([false, false]);
  });
});

describe('대사를 들을 때', () => {
  it('들을 줄이 남아 있으면 VEILED에 머문다', () => {
    // given
    const scene = createVeiledScene(2);

    // when
    scene.hearNext();

    // then
    expect(scene.getStatus()).toBe('VEILED');
  });

  it('마지막 대사까지 들으면 HEARD가 된다', () => {
    // given
    const scene = createVeiledScene(2);

    // when
    scene.hearNext();
    scene.hearNext();

    // then
    expect(scene.isHeard()).toBe(true);
  });

  it('한 번에 보면 HEARD가 된다', () => {
    // given
    const scene = createVeiledScene(2);

    // when
    scene.hearAll();

    // then
    expect(scene.isHeard()).toBe(true);
  });

  it('답변이 끝나기 전에는 들을 수 없다', () => {
    // given
    const scene = createWaitingScene();

    // when
    const hearNext = () => scene.hearNext();
    const hearAll = () => scene.hearAll();

    // then
    expect(hearNext).toThrow(InvalidSceneTransitionError);
    expect(hearAll).toThrow(InvalidSceneTransitionError);
  });

  it('다 들은 뒤에는 더 들을 줄이 없다', () => {
    // given
    const scene = createHeardScene();

    // when
    const hearNext = () => scene.hearNext();

    // then
    expect(hearNext).toThrow(InvalidSceneTransitionError);
  });
});

describe('답변을 다시 생성했을 때', () => {
  it('대사가 가려져 있으면 WAITING부터 다시 시작한다', () => {
    // given
    const scene = createVeiledScene(2);

    // when
    scene.regenerate();

    // then
    expect(scene.getStatus()).toBe('WAITING');
  });

  it('다 들은 뒤에도 WAITING부터 다시 시작한다', () => {
    // given
    const scene = createHeardScene();

    // when
    scene.regenerate();

    // then
    expect(scene.getStatus()).toBe('WAITING');
  });

  it('듣다가 다시 생성하면 새 답변은 첫 줄부터 듣는다', () => {
    // given
    const scene = createVeiledScene(2);
    scene.hearNext();
    scene.regenerate();
    scene.receive(createSpeeches(2));

    // when
    scene.hearNext();

    // then
    expect(scene.getStatus()).toBe('VEILED');
  });

  it('문틈을 켜지 않았으면 IDLE에 머문다', () => {
    // given
    const scene = new EavesdropScene();

    // when
    scene.regenerate();

    // then
    expect(scene.getStatus()).toBe('IDLE');
  });
});

describe('닫았을 때', () => {
  it('어느 상태에서나 IDLE로 돌아간다', () => {
    // given
    const scenes = [
      new EavesdropScene(),
      createReadyScene(),
      createWaitingScene(),
      createVeiledScene(2),
      createHeardScene(),
    ];

    // when
    scenes.forEach((scene) => scene.close());

    // then
    scenes.forEach((scene) => expect(scene.getStatus()).toBe('IDLE'));
  });
});
