import { BUTTON_SIZES, platform } from '@/theme/platform';
import { radius } from '@/theme/radius';
import { typography } from '@/theme/typography';

describe('Standard mobile button size tokens', () => {
  test('defines strictly ordered xs, sm, md, lg minHeights matching compact visual scale', () => {
    expect(BUTTON_SIZES.xs.minHeight).toBe(28);
    expect(BUTTON_SIZES.sm.minHeight).toBe(32);
    expect(BUTTON_SIZES.md.minHeight).toBe(40);
    expect(BUTTON_SIZES.lg.minHeight).toBe(44);
    expect(BUTTON_SIZES.xs.minHeight).toBeLessThan(BUTTON_SIZES.sm.minHeight);
    expect(BUTTON_SIZES.sm.minHeight).toBeLessThan(BUTTON_SIZES.md.minHeight);
    expect(BUTTON_SIZES.md.minHeight).toBeLessThan(BUTTON_SIZES.lg.minHeight);
    expect(platform.button.lg.minHeight).toBe(platform.touchTarget.buttonHeight);
  });

  test('ensures all button sizes reach >= 44px accessible vertical touch target via hitSlop', () => {
    for (const size of ['xs', 'sm', 'md', 'lg'] as const) {
      const spec = BUTTON_SIZES[size];
      const verticalTouch = spec.minHeight + spec.hitSlop.top + spec.hitSlop.bottom;
      expect(verticalTouch).toBeGreaterThanOrEqual(platform.touchTarget.minSize);
    }
  });

  test('ensures disabledFlat strips elevation/shadow without changing layout box properties', () => {
    expect(platform.button.disabledFlat).toEqual({
      shadowOpacity: 0,
      elevation: 0,
    });
    expect(platform.button.disabledFlat).not.toHaveProperty('height');
    expect(platform.button.disabledFlat).not.toHaveProperty('paddingVertical');
    expect(platform.button.disabledFlat).not.toHaveProperty('paddingHorizontal');
    expect(platform.button.disabledFlat).not.toHaveProperty('borderWidth');
  });
});

describe('Standard form input size tokens', () => {
  test('enforces 44px max single-line height and 8px border radius', () => {
    expect(platform.input.height).toBe(44);
    expect(platform.input.minHeight).toBe(44);
    expect(platform.input.height).toBeLessThanOrEqual(44);
    expect(platform.input.borderRadius).toBe(8);
    expect(platform.input.paddingVertical).toBe(0);
    expect(platform.input.multilineMinHeight).toBeGreaterThan(platform.input.height);
  });
});

describe('Standard radius scale tokens', () => {
  test('defines xs, sm, md, lg, full scale and aligns buttons & inputs to radius.md', () => {
    expect(radius).toEqual({
      xs: 4,
      sm: 6,
      md: 8,
      lg: 10,
      full: 999,
    });
    expect(BUTTON_SIZES.xs.borderRadius).toBe(radius.sm);
    expect(BUTTON_SIZES.sm.borderRadius).toBe(radius.md);
    expect(BUTTON_SIZES.md.borderRadius).toBe(radius.md);
    expect(BUTTON_SIZES.lg.borderRadius).toBe(radius.md);
    expect(platform.input.borderRadius).toBe(radius.md);
  });
});

describe('Unified typography scale tokens', () => {
  test('defines strictly ordered micro..display sizes and matching lineHeights', () => {
    expect(typography.micro).toBe(11);
    expect(typography.small).toBe(12);
    expect(typography.caption).toBe(13);
    expect(typography.body).toBe(14);
    expect(typography.h3).toBe(16);
    expect(typography.h2).toBe(18);
    expect(typography.h1).toBe(20);
    expect(typography.display).toBe(24);
    expect(typography.lineHeight).toEqual({
      micro: 14,
      small: 16,
      caption: 18,
      body: 20,
      h3: 22,
      h2: 24,
      h1: 26,
      display: 30,
    });
    expect(platform.normalize.fontSize.body).toBe(typography.body);
    expect(platform.normalize.lineHeight.body).toBe(typography.lineHeight.body);
  });
});
