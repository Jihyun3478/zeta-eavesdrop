import { Speeches } from './speeches';

export type SceneStatus = 'IDLE' | 'READY' | 'WAITING' | 'VEILED' | 'HEARD';

export class InvalidSceneTransitionError extends Error {
  constructor(status: SceneStatus, action: string) {
    super(`${status} 상태에서는 할 수 없는 일입니다: ${action}`);
    this.name = 'InvalidSceneTransitionError';
  }
}

export class EavesdropScene {
  private status: SceneStatus = 'IDLE';
  private speeches = Speeches.from([]);
  private heardCount = 0;
  // 답변이 아직 만들어지는 중이라 대사가 더 올 수 있는지
  private isArriving = false;

  // 문틈 안에서 일어나는 일: 할 수 없는 상태에서 부르면 예외를 던진다.

  prepare(): void {
    this.requireStatus('IDLE', '엿들을 준비');
    this.status = 'READY';
  }

  hearNext(): void {
    this.requireStatus('VEILED', '다음 줄 듣기');
    if (this.isAllHeard()) {
      throw new InvalidSceneTransitionError(this.status, '아직 오지 않은 줄 듣기');
    }
    this.heardCount += 1;
    this.finishListening();
  }

  hearAll(): void {
    this.requireStatus('VEILED', '한 번에 보기');
    this.heardCount = this.speeches.count();
    this.status = 'HEARD';
  }

  close(): void {
    this.status = 'IDLE';
    this.forgetReply();
  }

  // 제타에서 일어나는 일: 문틈을 쓰지 않을 때도 일어나므로, 상관없는 상태에서는 넘어간다.

  send(isEavesdropping: boolean): void {
    if (this.status === 'IDLE') {
      return;
    }
    if (isEavesdropping) {
      this.status = 'WAITING';
      this.forgetReply();
      return;
    }
    this.close();
  }

  // 답변이 만들어지는 동안, 지금까지 도착한 대사를 받는다.
  arrive(speeches: Speeches): void {
    if (!this.isExpectingReply() || speeches.isEmpty()) {
      return;
    }
    this.isArriving = true;
    this.takeSpeeches(speeches);
  }

  // 답변이 끝났을 때, 모든 대사를 받는다.
  receive(speeches: Speeches): void {
    if (!this.isExpectingReply()) {
      return;
    }
    if (speeches.isEmpty()) {
      this.close();
      return;
    }
    this.isArriving = false;
    this.takeSpeeches(speeches);
    this.finishListening();
  }

  regenerate(): void {
    if (this.status === 'VEILED' || this.status === 'HEARD') {
      this.status = 'WAITING';
      this.forgetReply();
    }
  }

  isHeard(): boolean {
    return this.status === 'HEARD';
  }

  getStatus(): SceneStatus {
    return this.status;
  }

  getSpeeches(): Speeches {
    return this.speeches;
  }

  getHeardCount(): number {
    return this.heardCount;
  }

  isReplyArriving(): boolean {
    return this.isArriving;
  }

  // 답변을 기다리는 중이거나, 답변이 아직 만들어지는 중인지
  isReplyPending(): boolean {
    return this.status === 'WAITING' || this.isArriving;
  }

  isExpectingReply(): boolean {
    return this.status === 'WAITING' || this.status === 'VEILED' || this.status === 'HEARD';
  }

  private isAllHeard(): boolean {
    return this.heardCount >= this.speeches.count();
  }

  // 한 번에 보기를 누른 뒤라면 HEARD에 머문다.
  private takeSpeeches(speeches: Speeches): void {
    this.speeches = speeches;
    if (this.status === 'WAITING') {
      this.status = 'VEILED';
    }
  }

  // 도착한 줄을 다 들었어도, 답변이 끝나기 전이면 다음 줄을 기다린다.
  private finishListening(): void {
    if (this.isAllHeard() && !this.isArriving) {
      this.status = 'HEARD';
    }
  }

  private forgetReply(): void {
    this.speeches = Speeches.from([]);
    this.heardCount = 0;
    this.isArriving = false;
  }

  private requireStatus(expected: SceneStatus, action: string): void {
    if (this.status !== expected) {
      throw new InvalidSceneTransitionError(this.status, action);
    }
  }
}
