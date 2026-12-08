// Exponential velocity response integrated over the frame, in tiles per second.
export function travel(velocity, desired, dt, response = 32) {
  const decay = Math.exp(-response * dt);
  return {
    velocity: desired + (velocity - desired) * decay,
    distance: desired * dt + (velocity - desired) * (1 - decay) / response,
  };
}

export function radialStick(x = 0, y = 0, deadzone = 0.2) {
  const length = Math.hypot(x, y);
  if (!Number.isFinite(length) || length <= deadzone) return { x: 0, y: 0 };
  const strength = (Math.min(1, length) - deadzone) / (1 - deadzone);
  return { x: x * strength / length, y: y * strength / length };
}

export function followAxis(current, target, dt, rate, slack) {
  const offset = target - current;
  const outside = Math.max(0, Math.abs(offset) - slack);
  return current + Math.sign(offset) * outside * -Math.expm1(-rate * dt);
}
