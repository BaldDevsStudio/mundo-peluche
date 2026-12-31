shader_type spatial;
// La piel de abajo: pelitos pintados que tapan los huecos entre briznas. Va en la malla que se cubre de pelo.
render_mode ambient_light_disabled, specular_disabled;

uniform sampler2D trazos : filter_linear_mipmap_anisotropic, repeat_enable;
uniform float ancho = 0.03;
uniform float raiz_osc = 0.4;
uniform float envoltura = 0.25;
uniform float ralo = 0.0;        // pocos pelos: piel más clara y lisa
uniform vec3 color_base = vec3(1.0);
uniform float sin_datos = 0.0;   // 1 = la malla no trae color, oclusión ni largo
uniform vec3 tinta = vec3(1.0);
uniform vec3 cielo = vec3(0.13, 0.15, 0.55);
uniform vec3 suelo = vec3(0.11, 0.013, 0.09);
uniform vec4 huellas[12];
uniform vec3 huella_centro = vec3(0.0, 0.0, -1.0);

varying vec3 v_pos;
varying vec3 v_nor;
varying vec3 v_nw;
varying vec3 v_col;
varying float v_ao;
varying float v_pelon;

// Compatibility espera ALBEDO y EMISSION en sRGB; Forward+ y Mobile, en lineal
vec3 salida(vec3 c, bool srgb) { return srgb ? max(1.055 * pow(max(c, vec3(0.0)), vec3(0.416667)) - 0.055, vec3(0.0)) : c; }

void vertex() {
	v_pos = VERTEX * length(MODEL_MATRIX[1].xyz) / (ancho * 300.0);
	v_nor = NORMAL;
	v_nw = normalize(MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz;
	v_pelon = max((1.0 - smoothstep(0.03, 0.12, UV.y)) * (1.0 - sin_datos), ralo);
	v_ao = mix(UV.x, 1.0, sin_datos);
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float aplasta = 0.0;
	if (huella_centro.z > 0.0 && distance(w.xz, huella_centro.xy) < huella_centro.z) {
		for (int i = 0; i < 12; i++) {
			aplasta = max(aplasta, huellas[i].z * (1.0 - smoothstep(huellas[i].w * 0.35, huellas[i].w, distance(w.xz, huellas[i].xy))));
		}
	}
	v_col = mix(COLOR.rgb, vec3(1.0), sin_datos) * color_base * tinta * (1.0 - aplasta * 0.5);
}

void fragment() {
	vec3 w = pow(abs(v_nor), vec3(5.0));
	w /= w.x + w.y + w.z;
	float t = texture(trazos, v_pos.zy).r * w.x + texture(trazos, v_pos.xz).r * w.y + texture(trazos, v_pos.xy).r * w.z;
	vec3 alb = mix(pow(v_col, vec3(1.25)) * mix(raiz_osc, 1.0, 0.38), v_col, v_pelon);
	alb *= mix(mix(0.34, 1.75, t), 0.9 + 0.2 * t, v_pelon);
	ALBEDO = salida(alb, OUTPUT_IS_SRGB);
	ROUGHNESS = 1.0;
	EMISSION = salida(alb * mix(suelo, cielo, normalize(v_nw).y * 0.5 + 0.5) * v_ao, OUTPUT_IS_SRGB);
}

void light() {
	DIFFUSE_LIGHT += clamp((dot(NORMAL, LIGHT) + envoltura) / (1.0 + envoltura), 0.0, 1.0) * ATTENUATION * LIGHT_COLOR / PI * mix(v_ao, 1.0, 0.55);
}
