// Ambient module declarations for packages and built-ins without local @types packages.
declare module 'qrcode' {
  export interface QRCodeOptions {
    width?: number
    margin?: number
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H'
    color?: { dark?: string; light?: string }
  }
  const QRCode: {
    toCanvas(canvas: HTMLCanvasElement, text: string, options?: QRCodeOptions): Promise<void>
    toDataURL(text: string, options?: QRCodeOptions): Promise<string>
  }
  export default QRCode
}

declare module 'node:test' {
  export function describe(name: string, fn: () => void | Promise<void>): void
  export function it(name: string, fn: () => void | Promise<void>): void
}

declare module 'node:assert/strict' {
  const assert: {
    equal<T>(actual: unknown, expected: T, message?: string): asserts actual is T
    ok(value: unknown, message?: string): asserts value
    notEqual(actual: unknown, expected: unknown, message?: string): void
    deepEqual(actual: unknown, expected: unknown, message?: string): void
  }
  export default assert
}
