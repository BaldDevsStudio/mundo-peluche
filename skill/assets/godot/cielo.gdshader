shader_type sky;
// Cielo de diorama: degradado, grano de papel y estrellas. Lo arma mundo_peluche.gd.
uniform vec3 arriba : source_color = vec3(0.11, 0.31, 0.68);
uniform vec3 medio : source_color = vec3(0.29, 0.45, 0.81);
uniform vec3 abajo : source_color = vec3(0.60, 0.57, 0.88);
uniform float estrellas = 0.0;
uniform float grano = 0.035;

float azar(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }

void sky() {
	vec3 n = EYEDIR;
	vec3 k = mix(abajo, medio, smoothstep(-0.04, 0.20, n.y));
	k = mix(k, arriba, smoothstep(0.12, 0.58, n.y));
	k *= 1.0 + (azar(floor(n * 900.0)) + azar(floor(n * 430.0) + 7.0) - 1.0) * grano;
	vec3 q = n * 170.0;
	vec3 f = floor(q) + 0.5;
	float s = azar(f + 3.0);
	k += estrellas * step(0.988, s) * smoothstep(0.2 * s, 0.0, length(q - f)) * smoothstep(0.0, 0.4, n.y);
	COLOR = k;
}
