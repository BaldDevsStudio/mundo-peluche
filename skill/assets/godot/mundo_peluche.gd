class_name MundoPeluche
extends Node3D
## Luz, cielo, aire, viento, pisadas y detalle automático para una escena de peluche. Pon uno solo por escena.

const AMBIENTES := {
	cobalto = { cielo = ["1c4fae", "4a72cf", "9a92e0"], sol = "ffe0c6", fuerza = 2.05, dir = Vector3(28, 19, 13), sombra = "7d84f0", f_sombra = .60, rebote = "8a2f78", f_rebote = .45, aire = "9a96e4", cerca = 34., lejos = 170., estrellas = 0., nube = ["ff9dab", "7d8ad8"] },
	azul = { cielo = ["23479c", "4d68bc", "b7a2dc"], sol = "ffe2cc", fuerza = 1.85, dir = Vector3(28, 17, 12), sombra = "8a94f4", f_sombra = .66, rebote = "a8507c", f_rebote = .50, aire = "a79ede", cerca = 34., lejos = 170., estrellas = 0., nube = ["ff8f9c", "7f82d0"] },
	dia = { cielo = ["2a74c8", "5a98dc", "a9c4ee"], sol = "ffeccb", fuerza = 1.95, dir = Vector3(27, 22, 14), sombra = "8aa6f4", f_sombra = .56, rebote = "7a5f4a", f_rebote = .45, aire = "9dbbe8", cerca = 38., lejos = 190., estrellas = 0., nube = ["ffffff", "9fc0ea"] },
	ocaso = { cielo = ["33489c", "7a4f97", "ee6f86"], sol = "ffb389", fuerza = 1.65, dir = Vector3(30, 11, 14), sombra = "7a6fe0", f_sombra = .55, rebote = "a03468", f_rebote = .50, aire = "c0668f", cerca = 30., lejos = 150., estrellas = .25, nube = ["ff7f86", "8a4f98"] },
	noche = { cielo = ["0b1746", "1a2a70", "4b3f94"], sol = "9fb0ff", fuerza = .62, dir = Vector3(-16, 24, 14), sombra = "4e58b4", f_sombra = .42, rebote = "4a2460", f_rebote = .50, aire = "2c2f78", cerca = 24., lejos = 130., estrellas = 1., nube = ["6f74c8", "232c74"] },
}

@export_enum("cobalto", "azul", "dia", "ocaso", "noche") var ambiente := "cobalto"
@export var viento := Vector4(.8, 0., .35, .12):  ## xyz dirección, w fuerza
	set(v):
		viento = v
		for p in Peluche.todos: p.poner("viento", viento)
@export_range(1., 4., .1) var px := 1.8           ## grosor mínimo del pelo en pixeles: más alto = menos pelos
@export var tope_triangulos := 600000             ## 300 mil para celulares modestos, 1.5 millones en PC
@export var recupera := 6.                        ## segundos que tarda el pelo en levantarse
@export var nubes := 6                            ## cuántas; 0 = sin nubes
@export var rumbo_nubes := -90.                   ## grados: −90 = hacia −z, que es a donde suele ver la cámara
@export var arco_nubes := 110.                    ## qué tanto se abren

static var actual: MundoPeluche

var sol := DirectionalLight3D.new()
var entorno := WorldEnvironment.new()
var triangulos := 0                               # los de pelo que se dibujaron en el último cuadro
var _cielo := ShaderMaterial.new()
var _nube := ShaderMaterial.new()
var _corral := Node3D.new()
var _hoy := {}
var _huellas: Array[Vector4] = []
var _aqui := Vector2(1e9, 1e9)
var _ultima := Vector2(1e9, 1e9)
var _turno := 0
var _tween: Tween


func _enter_tree() -> void:
	actual = self


func _exit_tree() -> void:
	if actual == self: actual = null


func _ready() -> void:
	sol.shadow_enabled = true
	sol.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	sol.directional_shadow_max_distance = 90.
	sol.shadow_blur = 1.6
	sol.shadow_normal_bias = 1.5
	add_child(sol)
	_cielo.shader = preload("cielo.gdshader")
	var e := Environment.new()
	e.background_mode = Environment.BG_SKY
	e.sky = Sky.new()
	e.sky.sky_material = _cielo
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	e.fog_enabled = true
	e.fog_mode = Environment.FOG_MODE_DEPTH
	e.fog_density = 1.
	e.fog_sky_affect = 0.
	entorno.environment = e
	add_child(entorno)
	for i in 12: _huellas.append(Vector4(0, 0, 0, 1))
	_poner_nubes()
	poner(ambiente)


func _poner_nubes() -> void:
	_nube.shader = preload("nube.gdshader")
	_nube.set_shader_parameter("dibujo", preload("nube.png"))
	add_child(_corral)
	var rng := RandomNumberGenerator.new()
	rng.seed = 6
	for i in nubes:
		var q := MeshInstance3D.new()
		q.mesh = QuadMesh.new()
		q.material_override = _nube
		q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var a := deg_to_rad(rumbo_nubes + arco_nubes * ((i + .5 + (rng.randf() - .5) * .7) / nubes - .5))
		var ancho := 40. * rng.randf_range(.6, 1.4)
		q.scale = Vector3(ancho, ancho * .5, 1.)
		q.position = Vector3(cos(a) * 120., rng.randf_range(22., 54.), sin(a) * 120.)
		_corral.add_child(q)


## Cambia de ambiente; con «segundos» lo hace poco a poco
func poner(nombre: String, segundos := 0.) -> void:
	ambiente = nombre
	var destino := _leer(AMBIENTES[nombre])
	if _tween: _tween.kill()
	if segundos <= 0. or _hoy.is_empty():
		_aplicar(destino)
		return
	var origen := _hoy.duplicate(true)
	_tween = create_tween()
	_tween.tween_method(func(t: float) -> void:
		var m := {}
		for k: String in destino: m[k] = lerp(origen[k], destino[k], t)
		_aplicar(m), 0., 1., segundos).set_trans(Tween.TRANS_SINE)


## Le pone la luz del momento a un Peluche recién creado (Peluche la llama solo)
func vestir(p: Peluche) -> void:
	if _hoy.is_empty(): return
	var s: Color = _hoy.sombra.srgb_to_linear() * _hoy.f_sombra
	var r: Color = _hoy.rebote.srgb_to_linear() * _hoy.f_rebote
	p.poner("cielo", Vector3(s.r, s.g, s.b))
	p.poner("suelo", Vector3(r.r, r.g, r.b))
	p.poner("viento", viento)


## Llámala cada cuadro con la posición de quien camina
func pisar(donde: Vector3, radio := .7) -> void:
	_aqui = Vector2(donde.x, donde.z)
	if _aqui.distance_to(_ultima) > radio * .5:
		_ultima = _aqui
		_turno = (_turno + 1) % 12
	_huellas[_turno] = Vector4(_aqui.x, _aqui.y, 1., radio)


func _process(dt: float) -> void:
	var cam := get_viewport().get_camera_3d()
	if cam == null: return
	_corral.rotate_y(dt * .0022)
	for i in 12: _huellas[i].z = maxf(0., _huellas[i].z - dt / recupera)
	var foco := get_viewport().get_visible_rect().size.y / (2. * tan(deg_to_rad(cam.fov) * .5))
	var L: Array[Peluche] = []
	var parte := PackedFloat32Array()
	var molde := PackedInt32Array()
	for p in Peluche.todos:
		if p.pisable:
			p.poner("huellas", _huellas)
			p.poner("huella_centro", Vector3(_aqui.x, _aqui.y, 9.))
		if p.multimesh == null or p.multimesh.instance_count == 0 or not p.is_visible_in_tree(): continue
		var w := p.ancho_en_pantalla(cam, foco)
		L.append(p)
		parte.append(clampf(w / px, .05, 1.))
		var l := p.largo_en_pantalla(w)
		molde.append(0 if w > 3.4 or l > 26. else (1 if w > 1.5 or l > 9. else 2))
	# primero simplifica cada pelo; si aún se pasa del tope, dibuja menos
	var suma := _contar(L, parte, molde)
	for vuelta in 2:
		if suma <= tope_triangulos: break
		for i in L.size(): molde[i] = mini(2, molde[i] + 1)
		suma = _contar(L, parte, molde)
	var k := minf(1., tope_triangulos / maxf(suma, 1.))
	for i in L.size(): L[i].mostrar(molde[i], parte[i], k)
	triangulos = int(suma * k)


static func _contar(L: Array[Peluche], parte: PackedFloat32Array, molde: PackedInt32Array) -> float:
	var s := 0.
	for i in L.size(): s += L[i].cuantos(parte[i]) * L[i].moldes[molde[i]].surface_get_array_index_len(0) / 3.
	return s


static func _leer(a: Dictionary) -> Dictionary:
	return { arriba = Color(a.cielo[0]), medio = Color(a.cielo[1]), abajo = Color(a.cielo[2]), sol = Color(a.sol), sombra = Color(a.sombra), rebote = Color(a.rebote), aire = Color(a.aire), dir = a.dir.normalized(), fuerza = a.fuerza, f_sombra = a.f_sombra, f_rebote = a.f_rebote, cerca = a.cerca, lejos = a.lejos, estrellas = a.estrellas, nube_luz = Color(a.nube[0]), nube_sombra = Color(a.nube[1]) }


func _aplicar(m: Dictionary) -> void:
	_hoy = m
	for k: String in ["arriba", "medio", "abajo", "estrellas"]: _cielo.set_shader_parameter(k, m[k])
	_nube.set_shader_parameter("luz", m.nube_luz)
	_nube.set_shader_parameter("sombra", m.nube_sombra)
	# Compatibility suma en sRGB la luz con sombra y sale más clara; aquí se emparejan los tres renderizadores
	var ajuste := .70 if RenderingServer.get_current_rendering_method() == "gl_compatibility" else .85
	sol.light_color = m.sol
	sol.light_energy = m.fuerza * ajuste
	sol.look_at_from_position(m.dir * 10., Vector3.ZERO)
	var e := entorno.environment
	e.ambient_light_color = m.sombra
	e.ambient_light_energy = m.f_sombra
	e.fog_light_color = m.aire
	e.fog_depth_begin = m.cerca
	e.fog_depth_end = m.lejos
	for p in Peluche.todos: vestir(p)
