export type DogPhase = 'hidden' | 'sniff' | 'laugh' | 'retrieve';

export interface DogState {
  phase: DogPhase;
  timer: number;
}

export function startDogInterlude(_hitWave: boolean): DogState {
  return { phase: 'sniff', timer: 0.6 };
}

export function updateDog(dog: DogState, dt: number): DogState {
  if (dog.phase === 'hidden') return dog;
  dog.timer -= dt;
  if (dog.timer > 0) return dog;
  if (dog.phase === 'sniff') {
    return { ...dog, phase: 'hidden', timer: 0 };
  }
  return { ...dog, phase: 'hidden', timer: 0 };
}

export function advanceDogFromSniff(hitWave: boolean): DogState {
  return {
    phase: hitWave ? 'retrieve' : 'laugh',
    timer: hitWave ? 1.0 : 1.4,
  };
}
