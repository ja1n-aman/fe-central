export function validateSplits(
  amount: number,
  splits: { value: number }[],
  splitType: string
): { valid: boolean; error?: string } {
  if (splits.length === 0) {
    return { valid: false, error: "At least one member must be included in the split." };
  }

  if (splitType === "exact") {
    const sum = splits.reduce((acc, s) => acc + s.value, 0);
    if (Math.abs(sum - amount) > 0.01) {
      return {
        valid: false,
        error: `Splits sum to ₹${sum.toFixed(2)}, must equal ₹${amount.toFixed(2)}`,
      };
    }
  }

  if (splitType === "percentage") {
    const sum = splits.reduce((acc, s) => acc + s.value, 0);
    if (Math.abs(sum - 100) > 0.01) {
      return {
        valid: false,
        error: `Percentages sum to ${sum.toFixed(1)}%, must equal 100%`,
      };
    }
  }

  if (splitType === "shares") {
    const totalShares = splits.reduce((acc, s) => acc + s.value, 0);
    if (totalShares <= 0) {
      return { valid: false, error: "Total shares must be greater than 0." };
    }
  }

  return { valid: true };
}

export function computeEqualSplit(amount: number, memberCount: number): number {
  if (memberCount === 0) return 0;
  return Math.floor((amount / memberCount) * 100) / 100;
}

export function computeShareAmount(
  amount: number,
  shares: number,
  totalShares: number
): number {
  if (totalShares === 0) return 0;
  return Math.floor(((amount * shares) / totalShares) * 100) / 100;
}

export function computePercentageAmount(
  amount: number,
  percentage: number
): number {
  return Math.floor(((amount * percentage) / 100) * 100) / 100;
}
