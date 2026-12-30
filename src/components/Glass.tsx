/**
 * Frosted panel. Any element with the `glass` class and <Fx /> as its first child gets a blurred, tinted background.
 * The blur sits on its own layer so panels can be nested. The tint is solid enough to keep text readable over the photo.
 */
export function Fx() {
  return <span className="glass__fx" aria-hidden="true" />;
}
