// 만 원 단위의 입력 문자열을 서버에 보낼 원 단위 정수로 변환
export const parsePriceInput = (value: string): number | undefined => {
  if (!/^(?:\d+(?:\.\d{0,4})?|\.\d{1,4})$/.test(value)) return undefined;
  const [integer = '', decimal = ''] = value.split('.');
  const won = Number(`${integer || '0'}${decimal.padEnd(4, '0')}`);
  return Number.isSafeInteger(won) ? won : undefined;
};

// 서버의 원 단위 금액을 입력창에 표시할 만 원 단위 문자열로 변환
export const formatPriceInput = (value: number | null | undefined): string => {
  if (value == null) return '';
  const digits = String(value).padStart(5, '0');
  const integer = digits.slice(0, -4);
  const decimal = digits.slice(-4).replace(/0+$/, '');
  return decimal ? `${integer}.${decimal}` : integer;
};
