// Shadows that soften with height, as a real sun's do: find what blocks the light, then blur by how
// far away it is. This replaces the hard-edged filter three uses for BasicShadowMap. What three passes on
// as the light's intensity is here the widest any blur can be: the only distance worth searching.
import { ShaderChunk } from "three";

const filter = /* glsl */ `
#define LOOKS 9
#define TAPS 20
float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec2 spiral(int i, int n, float turn) {
  float r = sqrt((float(i) + .5) / float(n)), a = float(i) * 2.399963 + turn;
  return vec2(cos(a), sin(a)) * r;
}
float getShadow(sampler2D shadowMap, vec2 shadowMapSize, float widest, float shadowBias, float size, vec4 at) {
  at.xyz /= at.w; at.z += shadowBias;
  if (at.x < 0. || at.x > 1. || at.y < 0. || at.y > 1. || at.z > 1.) return 1.;
  float turn = noise(gl_FragCoord.xy) * 6.2831853, depth = 0., hits = 0., px = 1. / shadowMapSize.x, reach = max(widest, 2. * px);
  vec2 shape = vec2(1., shadowMapSize.x / shadowMapSize.y); // the map need not be square, but its texels are
  for (int i = 0; i < LOOKS; i++) {
    float d = textureLod(shadowMap, at.xy + spiral(i, LOOKS, turn) * shape * reach, 0.).r;
    if (d < at.z) { depth += d; hits += 1.; }
  }
  if (hits < .5) return 1.;
  float blur = clamp((at.z - depth / hits) * size, 1.5 * px, reach), lit = 0.;
  for (int i = 0; i < TAPS; i++) lit += step(at.z, textureLod(shadowMap, at.xy + spiral(i, TAPS, turn) * shape * blur, 0.).r);
  return lit / float(TAPS);
}`;

const src = ShaderChunk.shadowmap_pars_fragment;
if (!src.includes("#define TAPS")) {
  const start = src.lastIndexOf("float getShadow( sampler2D shadowMap");
  const tail = src.indexOf("return mix( 1.0, shadow, shadowIntensity );", start);
  const end = src.indexOf("}", tail) + 1;
  if (start < 0 || tail < 0 || end <= start) throw new Error("three moved its shadow filter: update lib/table/soft-shadow.ts");
  ShaderChunk.shadowmap_pars_fragment = `${src.slice(0, start)}\n${filter}\n${src.slice(end)}`;
}
