// Shamir's Secret Sharing over small prime field (simplified, for visualization)
// Using prime p = 251 for demo purposes

const PRIME = 251

function mod(a: number, m: number): number {
  return ((a % m) + m) % m
}

function modPow(base: number, exp: number, m: number): number {
  let result = 1
  base = mod(base, m)
  while (exp > 0) {
    if (exp % 2 === 1) result = mod(result * base, m)
    exp = Math.floor(exp / 2)
    base = mod(base * base, m)
  }
  return result
}

function modInverse(a: number, m: number): number {
  return modPow(a, m - 2, m)
}

// Generate shares for secret s with threshold k out of n
export function generateShares(secret: number, n: number, k: number): Array<{ x: number; y: number }> {
  // Generate random polynomial coefficients a1..a(k-1)
  const coeffs = [mod(secret, PRIME)]
  for (let i = 1; i < k; i++) {
    coeffs.push(Math.floor(Math.random() * (PRIME - 1)) + 1)
  }

  const shares: Array<{ x: number; y: number }> = []
  for (let x = 1; x <= n; x++) {
    let y = 0
    for (let j = 0; j < k; j++) {
      y = mod(y + coeffs[j] * modPow(x, j, PRIME), PRIME)
    }
    shares.push({ x, y })
  }
  return shares
}

// Reconstruct secret from k shares using Lagrange interpolation
export function reconstructSecret(shares: Array<{ x: number; y: number }>): number {
  let secret = 0
  const k = shares.length
  for (let i = 0; i < k; i++) {
    let num = 1
    let den = 1
    for (let j = 0; j < k; j++) {
      if (i === j) continue
      num = mod(num * (-shares[j].x), PRIME)
      den = mod(den * (shares[i].x - shares[j].x), PRIME)
    }
    const lagrange = mod(num * modInverse(den, PRIME), PRIME)
    secret = mod(secret + shares[i].y * lagrange, PRIME)
  }
  return secret
}

export const PRIME_VALUE = PRIME
