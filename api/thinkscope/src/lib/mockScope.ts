import type { Scope } from './scope'
export class MockScope implements Scope {
  async probe() { return true }
  async preview() { return './samples/sunflower.webp' }
}
