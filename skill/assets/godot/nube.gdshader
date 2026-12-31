shader_type spatial;
// Nube plana de fieltro que siempre mira a la cámara. La usa mundo_peluche.gd.
render_mode unshaded, cull_disabled, depth_draw_never, fog_disabled, shadows_disabled;
uniform sampler2D dibujo : filter_linear_mipmap;
uniform vec3 luz : source_color = vec3(1.0, 0.62, 0.67);
uniform vec3 sombra : source_color = vec3(0.49, 0.54, 0.85);

void vertex() {
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0] * length(MODEL_MATRIX[0].xyz), INV_VIEW_MATRIX[1] * length(MODEL_MATRIX[1].xyz), INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
}

void fragment() {
	vec4 k = texture(dibujo, UV);
	ALBEDO = mix(sombra, luz, smoothstep(0.25, 0.85, k.r));
	ALPHA = k.a * 0.96;
}
