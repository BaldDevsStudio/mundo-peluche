shader_type spatial;
// Pelo de briznas para Godot 4 (Forward+, Mobile y Compatibility). Lo usa peluche.gd con un MultiMesh.
// Base de cada instancia: x = peinado, y = normal, origen = raíz. INSTANCE_CUSTOM: x azar, y largo, z oclusión.
render_mode skip_vertex_transform, cull_disabled, ambient_light_disabled, specular_disabled;

uniform float largo = 0.5;
uniform float ancho = 0.03;
uniform float grosor = 1.0;            // lo mueve MundoPeluche según la distancia
uniform float raiz_osc : hint_range(0.0, 1.0) = 0.4;
uniform float punta_cla : hint_range(0.0, 1.0) = 0.36;
uniform float petalo : hint_range(0.0, 1.0) = 0.0;
uniform float sacudida = 0.0;
uniform float peso = 0.0;              // el pelo largo cuelga
uniform float ralo = 0.0;              // pocos pelos: raíces más claras
uniform float envoltura = 0.25;
uniform float contraluz = 0.55;
uniform vec3 tinta = vec3(1.0);
uniform vec4 viento = vec4(0.8, 0.0, 0.35, 0.12);   // xyz dirección, w fuerza
uniform vec3 cielo = vec3(0.13, 0.15, 0.55);        // luz de sombra desde arriba (lineal)
uniform vec3 suelo = vec3(0.11, 0.013, 0.09);       // rebote desde abajo (lineal)
uniform vec4 huellas[12];                            // x, z, fuerza, radio
uniform vec3 huella_centro = vec3(0.0, 0.0, -1.0);  // x, z, alcance (negativo = nadie pisa)

varying vec3 v_alb;
varying float v_h;
varying float v_ao;
varying vec3 v_nw;

// Compatibility espera ALBEDO y EMISSION en sRGB; Forward+ y Mobile, en lineal
vec3 salida(vec3 c, bool srgb) { return srgb ? max(1.055 * pow(max(c, vec3(0.0)), vec3(0.416667)) - 0.055, vec3(0.0)) : c; }

void vertex() {
	vec3 raiz = MODEL_MATRIX[3].xyz;
	float esc = length(MODEL_MATRIX[1].xyz);
	vec3 n = MODEL_MATRIX[1].xyz / max(esc, 1e-5);
	vec3 lean = MODEL_MATRIX[0].xyz / max(esc, 1e-5);
	float az = INSTANCE_CUSTOM.x;
	float az2 = fract(az * 37.7);
	float az3 = fract(az * 113.3);
	float h = VERTEX.y;
	float l = largo * INSTANCE_CUSTOM.y * esc;

	float onda = sin(dot(raiz, viento.xyz) * 0.55 - TIME * 1.7 + sin(raiz.x * 0.31 + raiz.z * 0.23) * 2.0);
	lean += viento.xyz * viento.w * (0.55 + 0.75 * onda + 0.22 * sin(TIME * (2.5 + az2 * 2.5) + az * 40.0));
	lean += (vec3(az, az2, az3) - 0.5) * sacudida * sin(TIME * 38.0 + az * 6.28) * 2.0;

	if (peso > 0.0) { lean.y -= peso; lean -= n * min(0.0, dot(lean, n) + 0.85); }  // sin meterse en la piel

	float aplasta = 0.0;
	if (huella_centro.z > 0.0 && distance(raiz.xz, huella_centro.xy) < huella_centro.z) {
		vec2 empuje = vec2(0.0);
		for (int i = 0; i < 12; i++) {
			vec2 d = raiz.xz - huellas[i].xy;
			float r = length(d);
			float f = huellas[i].z * (1.0 - smoothstep(huellas[i].w * 0.35, huellas[i].w, r));
			empuje += d / max(r, 0.05) * f;
			aplasta = max(aplasta, f);
		}
		lean = mix(lean, vec3(empuje.x, 0.0, empuje.y) * 2.2 - n * 0.86, aplasta);
		l *= 1.0 - aplasta * 0.22;
	}

	vec3 dir_f = normalize(n + lean);
	vec3 p1 = n * l * 0.5 * (1.0 - aplasta * 0.82);
	vec3 p2 = dir_f * l;
	vec3 p = raiz + 2.0 * h * (1.0 - h) * p1 + h * h * p2;
	vec3 t = normalize((1.0 - 2.0 * h) * p1 + h * p2 + n * 1e-4);
	vec3 v = CAMERA_POSITION_WORLD - raiz;
	float dist = length(v);
	v /= dist;
	vec3 lado = cross(t, v);
	lado /= max(length(lado), 1e-3);
	float perfil = mix(1.0 - h * h * (0.35 + 0.65 * h), sqrt(max(0.0, 1.0 - pow(abs(h * 1.06 - 0.5) / 0.56, 2.6))), petalo);
	float pixel = 2.0 / (VIEWPORT_SIZE.y * abs(PROJECTION_MATRIX[1][1]));
	p += lado * VERTEX.x * 0.5 * perfil * max(ancho * grosor * esc * (0.7 + 0.6 * az2), pixel * dist * 0.7);
	vec3 frente = cross(lado, t);
	float x = VERTEX.x;
	vec3 nr = normalize(mix(n + dir_f * 0.35 + lado * x * 0.45, lado * x * 0.95 + frente * sqrt(1.0 - 0.8 * x * x) * 0.9 + n * 0.45, petalo));

	vec3 col = COLOR.rgb * tinta * (1.0 - aplasta * 0.42);
	vec3 osc = mix(pow(col, vec3(1.55)) * raiz_osc, pow(col, vec3(1.25)) * mix(raiz_osc, 1.0, 0.38), ralo);
	vec3 cla = mix(col * 1.12, sqrt(col) * vec3(1.0, 0.96, 0.95), punta_cla * (0.35 + 0.9 * az3 * az3));
	v_alb = mix(osc, cla, mix(smoothstep(0.0, 0.95, h), smoothstep(-0.1, 1.0, h), petalo));
	v_ao = INSTANCE_CUSTOM.z * mix(mix(0.42, 0.92, ralo), 1.0, smoothstep(0.0, 0.75, h));
	v_h = h;
	v_nw = nr;
	if (dot(n, v) < -0.55) { p = raiz - n * 1000.0; }  // del otro lado: no se dibuja
	VERTEX = (VIEW_MATRIX * vec4(p, 1.0)).xyz;
	NORMAL = normalize((VIEW_MATRIX * vec4(nr, 0.0)).xyz);
}

void fragment() {
	ALBEDO = salida(v_alb, OUTPUT_IS_SRGB);
	ROUGHNESS = 1.0;
	EMISSION = salida(v_alb * mix(suelo, cielo, v_nw.y * 0.5 + 0.5) * v_ao, OUTPUT_IS_SRGB);
	NORMAL = normalize(FRONT_FACING ? NORMAL : -NORMAL);  // Godot voltea la normal en la cara de atrás; aquí no se quiere
}

void light() {
	float dif = clamp((dot(NORMAL, LIGHT) + envoltura) / (1.0 + envoltura), 0.0, 1.0);
	float tras = pow(clamp(dot(-VIEW, LIGHT), 0.0, 1.0), 3.0) * contraluz * v_h;
	DIFFUSE_LIGHT += (dif + tras) * ATTENUATION * LIGHT_COLOR / PI * mix(v_ao, 1.0, 0.55);
}
