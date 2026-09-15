import { useMemo } from 'react';
import { ALGORITHMS } from '../utils/jwtUtils';

export const useSecretStrength = (secret, algorithm = 'HS256') => useMemo(() => {
  const requiredBytes = ALGORITHMS[algorithm]?.minimumKeyBytes || 32;
  const byteLength = new TextEncoder().encode(secret || '').length;
  if (!secret) return { level: 'none', feedback: 'Enter the expected secret', percentage: 0, details: [] };

  const uniqueRatio = new Set(secret).size / Math.max(1, secret.length);
  const knownPlaceholder = /(password|secret|qwerty|123456|your[-_])/i.test(secret);
  const lengthRatio = Math.min(1, byteLength / requiredBytes);
  const percentage = Math.round(Math.max(0, Math.min(1, lengthRatio * 0.8 + uniqueRatio * 0.2 - (knownPlaceholder ? 0.35 : 0))) * 100);
  const level = percentage < 45 ? 'weak' : percentage < 80 ? 'medium' : 'strong';
  const feedback = byteLength < requiredBytes
    ? `${byteLength}/${requiredBytes} bytes — too short for ${algorithm}`
    : knownPlaceholder
      ? 'Length is adequate, but the value looks predictable'
      : 'Adequate length; use a CSPRNG-generated value in production';

  return {
    level,
    feedback,
    percentage,
    details: [
      { check: `At least ${requiredBytes} bytes for ${algorithm}`, passed: byteLength >= requiredBytes },
      { check: 'Does not resemble a common placeholder', passed: !knownPlaceholder, warning: knownPlaceholder },
      { check: 'Uses varied characters', passed: uniqueRatio >= 0.45 },
    ],
  };
}, [secret, algorithm]);

export default useSecretStrength;
