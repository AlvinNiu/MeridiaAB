/**
 * MurmurHash3 算法实现
 * 用于AB实验的用户分流
 */

export function MurmurHash3(key: string, seed: number = 0): number {
  let remainder = key.length & 3
  let bytes = key.length - remainder
  let h1 = seed
  let c1 = 0xcc9e2d51
  let c2 = 0x1b873593
  let i = 0

  while (i < bytes) {
    let k1 =
      (key.charCodeAt(i) & 0xff) |
      ((key.charCodeAt(i + 1) & 0xff) << 8) |
      ((key.charCodeAt(i + 2) & 0xff) << 16) |
      ((key.charCodeAt(i + 3) & 0xff) << 24)

    i += 4

    k1 = x86Multiply(k1, c1)
    k1 = x86Rotl(k1, 15)
    k1 = x86Multiply(k1, c2)

    h1 ^= k1
    h1 = x86Rotl(h1, 13)
    h1 = x86Multiply(h1, 5) + 0xe6546b64
  }

  let k1 = 0

  switch (remainder) {
    case 3:
      k1 ^= (key.charCodeAt(i + 2) & 0xff) << 16
    // fallthrough
    case 2:
      k1 ^= (key.charCodeAt(i + 1) & 0xff) << 8
    // fallthrough
    case 1:
      k1 ^= key.charCodeAt(i) & 0xff
      k1 = x86Multiply(k1, c1)
      k1 = x86Rotl(k1, 15)
      k1 = x86Multiply(k1, c2)
      h1 ^= k1
  }

  h1 ^= key.length
  h1 = x86Fmix(h1)

  return h1 >>> 0
}

function x86Multiply(m: number, n: number): number {
  return (m & 0xffff) * n + ((((m >>> 16) * n) & 0xffff) << 16)
}

function x86Rotl(n: number, b: number): number {
  return (n << b) | (n >>> (32 - b))
}

function x86Fmix(h: number): number {
  h ^= h >>> 16
  h = x86Multiply(h, 0x85ebca6b)
  h ^= h >>> 13
  h = x86Multiply(h, 0xc2b2ae35)
  h ^= h >>> 16
  return h
}
