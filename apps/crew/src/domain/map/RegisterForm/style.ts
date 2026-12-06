import { colors, spacing, typography } from '@sopt-mds/design-tokens';
import { styled } from 'stitches.config';

export const SField = styled('div', { display: 'flex', flexDirection: 'column', gap: spacing.s10, minWidth: 0 });
export const SFieldHeader = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  gap: spacing.s2,
  paddingInline: spacing.s2,
});
export const SLabel = styled('div', {
  ...typography.title5,
  display: 'flex',
  alignItems: 'center',
  gap: spacing.s4,
  color: colors.fg.neutral.bold,
});
export const SRequired = styled('span', { ...typography.title4, color: colors.fg.brand.default });
export const SDescription = styled('p', {
  ...typography.body2,
  color: colors.fg.neutral.default,
});
