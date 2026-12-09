import { BUTTON_SIZES, platform } from '@/theme/platform';

describe('Standard mobile button size tokens', () => {
  test('defines strictly ordered sm, md, lg fixed heights matching mobile best practices', () => {
    expect(BUTTON_SIZES.sm.height).toBe(36);
    expect(BUTTON_SIZES.md.height).toBe(44);
    expect(BUTTON_SIZES.lg.height).toBe(52);
    expect(BUTTON_SIZES.sm.height).toBeLessThan(BUTTON_SIZES.md.height);
    expect(BUTTON_SIZES.md.height).toBeLessThan(BUTTON_SIZES.lg.height);
    expect(platform.button.md.height).toBe(platform.touchTarget.buttonHeight);
  });

  test('ensures small buttons reach >= 44px accessible touch target via hitSlop', () => {
    const verticalTouch =
      BUTTON_SIZES.sm.height + platform.button.smHitSlop.top + platform.button.smHitSlop.bottom;
    expect(verticalTouch).toBeGreaterThanOrEqual(platform.touchTarget.minSize);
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
