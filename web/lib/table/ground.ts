// The table top. It has no colour of its own: it only draws what the light takes away from the page
// behind it, so the page's own text is shaded when a shadow falls on it.
import * as T from "three";

export type Light = { page: T.Vector3; sun: T.Color; sky: T.Color };

export function ground(light: Light, contact?: T.Texture) {
  const m = new T.ShadowMaterial({ transparent: true });
  Object.assign(m, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: false });
  const lift = { value: 0 };
  m.userData.lift = lift;
  m.customProgramCacheKey = () => (contact ? "contact" : "ground");
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uPage: { value: light.page }, uSun: { value: light.sun }, uSky: { value: light.sky } });
    if (contact) Object.assign(s.uniforms, { uContact: { value: contact }, uLift: lift });
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec2 vAt; void main() { vAt = uv;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "uniform vec3 color;",
        `uniform vec3 uPage, uSun, uSky; varying vec2 vAt; ${contact ? "uniform sampler2D uContact; uniform float uLift;" : ""}
        vec3 lin(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
        vec3 enc(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }`,
      )
      .replace(
        /gl_FragColor = vec4\( color[^;]+;[\s\S]*#include <premultiplied_alpha_fragment>/,
        `${contact ? "vec2 rim = min(vAt, 1. - vAt); float open = mix(1., texture2D(uContact, vAt).r, smoothstep(0., .12, min(rim.x, rim.y)) * (1. - uLift)); if (open > .996) discard;" : ""}
        float lit = getShadowMask();
        ${contact
          ? "vec3 left = (uSun * lit + uSky * open) / (uSun * lit + uSky);"
          : "vec3 left = (uSun * lit + uSky) / (uSun + uSky);"}
        vec3 seen = enc(lin(uPage) * left), k = seen / uPage; float keep = min(k.r, min(k.g, k.b));
        gl_FragColor = vec4(seen - uPage * keep, 1. - keep);`,
      );
  };
  return m;
}
