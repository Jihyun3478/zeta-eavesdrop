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

  // 문틈 안에서 일어나는 일: 할 수 없는 상태에서 부르면 예외를 던진다.

  prepare(): void {
    this.requireStatus('IDLE', '엿들을 준비');
    this.status = 'READY';
  }

  hearNext(): void {
    this.requireStatus('VEILED', '다음 줄 듣기');
    this.heardCount += 1;
    if (this.heardCount === this.speeches.count()) {
      this.status = 'HEARD';
    }
  }

  hearAll(): void {
    this.requireStatus('VEILED', '한 번에 보기');
    this.heardCount = this.speeches.count();
    this.status = 'HEARD';
  }

  close(): void {
    this.status = 'IDLE';
    this.speeches = Speeches.from([]);
    this.heardCount = 0;
  }

  // 제타에서 일어나는 일: 문틈을 쓰지 않을 때도 일어나므로, 상관없는 상태에서는 넘어간다.

  send(isEavesdropping: boolean): void {
    if (this.status === 'IDLE') {
      return;
    }
    if (isEavesdropping) {
      this.status = 'WAITING';
      return;
    }
    this.close();
  }

  receive(speeches: Speeches): void {
    if (this.status !== 'WAITING') {
      return;
    }
    if (speeches.isEmpty()) {
      this.close();
      return;
    }
    this.speeches = speeches;
    this.heardCount = 0;
    this.status = 'VEILED';
  }

  regenerate(): void {
    if (this.status === 'VEILED' || this.status === 'HEARD') {
      this.status = 'WAITING';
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

  private requireStatus(expected: SceneStatus, action: string): void {
    if (this.status !== expected) {
      throw new InvalidSceneTransitionError(this.status, action);
    }
  }
}
