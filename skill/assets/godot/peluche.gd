@tool
class_name Peluche
extends MultiMeshInstance3D
## Cubre de pelo una malla: ponlo como hijo de un MeshInstance3D (o asigna «malla») y se peina solo.
##
## De la malla lee COLOR (color por vértice, lineal), UV.x (oclusión) y UV.y (largo del pelo),
## que es lo que traen los .glb de a-glb.mjs. Con cualquier otra malla activa «malla_simple» y elige «color».

enum Fibra { PASTO, MUSGO, FELPA, MELENA, PETALO }

const FIBRAS: Array[Dictionary] = [
	{ largo = .50, ancho = .032, densidad = 62.0, seg = 3, caos = .42, caida = .35, variar = .45, sueltos = .03, mechon = .28, esc_mechon = 1.3, punta = .36, raiz = .40, petalo = 0.0 },
	{ largo = .20, ancho = .020, densidad = 260.0, seg = 2, caos = 1.0, caida = .05, variar = .50, sueltos = .02, mechon = .20, esc_mechon = 2.5, punta = .22, raiz = .34, petalo = 0.0 },
	{ largo = .17, ancho = .018, densidad = 300.0, seg = 1, caos = .75, caida = .15, variar = .40, sueltos = .02, mechon = .25, esc_mechon = 2.2, punta = .32, raiz = .52, petalo = 0.0 },
	{ largo = .95, ancho = .024, densidad = 115.0, seg = 4, caos = .35, caida = .95, variar = .50, sueltos = .06, mechon = .55, esc_mechon = 1.1, punta = .42, raiz = .40, petalo = 0.0 },
	{ largo = .46, ancho = .150, densidad = 78.0, seg = 5, caos = .42, caida = .50, variar = .35, sueltos = .00, mechon = .10, esc_mechon = 1.0, punta = .30, raiz = .50, petalo = 1.0 },
]
const PELO := preload("pelo.gdshader")
const PIEL := preload("piel.gdshader")
const TRAZOS := preload("trazos.png")

@export var fibra := Fibra.PASTO
@export_range(0.1, 8.0, 0.01) var escala := 1.0     ## largo, ancho y densidad juntos
@export_range(0.05, 3.0, 0.01) var densidad := 1.0  ## 1 = la normal de esa fibra
@export var peine := Vector3.ZERO                   ## hacia dónde se acuesta el pelo
@export var claros: Array[Vector4] = []             ## xyz + radio: pelo corto alrededor de ojos, nariz, boca
@export var pisable := false                        ## se aplasta con MundoPeluche.pisar()
@export var malla: Mesh                             ## vacío = la del nodo padre
@export var malla_simple := false                   ## la malla no trae color, oclusión ni largo
@export var color := Color("e0506a")                ## solo con malla_simple
@export var semilla := 7
@export var volver_a_peinar := false:
	set(v):
		if v: peinar()

static var todos: Array[Peluche] = []

var ancho := .03            # ancho real de cada pelo, lo usa MundoPeluche
var moldes: Array[ArrayMesh] = []
var _pelo: ShaderMaterial
var _piel: ShaderMaterial
var _centro := Vector3.ZERO
var _radio := 1.0


func _enter_tree() -> void:
	todos.append(self)


func _exit_tree() -> void:
	todos.erase(self)


func _ready() -> void:
	if _pelo == null: peinar()


## 0 quieto … 1 perro mojado
func sacudir(v: float) -> void:
	poner("sacudida", v)


## Multiplica el color de todo el pelaje
func tenir(c: Color) -> void:
	var l := c.srgb_to_linear()
	poner("tinta", Vector3(l.r, l.g, l.b))


## Cambia un uniforme en el pelo y en la piel a la vez
func poner(nombre: StringName, v: Variant) -> void:
	if _pelo: _pelo.set_shader_parameter(nombre, v)
	if _piel: _piel.set_shader_parameter(nombre, v)


func peinar() -> void:
	var padre := get_parent() as MeshInstance3D
	var m: Mesh = malla if malla else (padre.mesh if padre else null)
	if m == null: return
	var f := FIBRAS[fibra]
	var es_petalo: bool = f.petalo > 0.0
	ancho = f.ancho * escala
	_pelo = ShaderMaterial.new()
	_pelo.shader = PELO
	_piel = ShaderMaterial.new()
	_piel.shader = PIEL
	poner("ancho", ancho)
	poner("raiz_osc", f.raiz)
	_pelo.set_shader_parameter("largo", f.largo * escala)
	_pelo.set_shader_parameter("punta_cla", f.punta)
	_pelo.set_shader_parameter("petalo", f.petalo)
	_piel.set_shader_parameter("trazos", TRAZOS)
	if malla_simple:
		var l := color.srgb_to_linear()
		_piel.set_shader_parameter("color_base", Vector3(l.r, l.g, l.b))
		_piel.set_shader_parameter("sin_datos", 1.0)
	if padre and padre.mesh == m: padre.material_override = _piel

	moldes = [_molde(f.seg, es_petalo), _molde(mini(f.seg, 2), es_petalo), _molde(1, es_petalo)]
	var buf := _sembrar(m, f)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.use_custom_data = true
	mm.mesh = moldes[0]
	mm.instance_count = buf.size() / 20
	if buf.size() > 0: mm.buffer = buf
	multimesh = mm
	material_override = _pelo
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var caja := m.get_aabb().grow(f.largo * escala * 1.7)
	custom_aabb = caja
	_centro = caja.get_center()
	_radio = caja.size.length() * .5
	if MundoPeluche.actual: MundoPeluche.actual.vestir(self)


## Pixeles de ancho que mide un pelo en pantalla
func ancho_en_pantalla(cam: Camera3D, foco: float) -> float:
	var e := global_transform.basis.get_scale().x
	return ancho * e * foco / maxf(cam.near, cam.global_position.distance_to(global_transform * _centro) - _radio * e * .7)


## La llama MundoPeluche. molde 0 = brizna completa … 2 = un solo triángulo; parte = fracción de pelos que se dibujan
func mostrar(molde: int, parte: float, grosor: float) -> void:
	if multimesh.mesh != moldes[molde]: multimesh.mesh = moldes[molde]
	multimesh.visible_instance_count = maxi(1, int(multimesh.instance_count * parte))
	_pelo.set_shader_parameter("grosor", grosor)


## Una brizna: x = −1..1, y = 0..1. El shader la dobla y la gira hacia la cámara
static func _molde(seg: int, es_petalo: bool) -> ArrayMesh:
	var cols := 3 if es_petalo else 2
	var filas: Array[float] = []
	if es_petalo:
		filas.assign([0., .28, .56, .8, .94] if seg > 2 else [0., .45, .85])
	else:
		for i in seg: filas.append(float(i) / seg)
	var v := PackedVector3Array()
	var t := PackedInt32Array()
	for h in filas:
		for c in cols: v.append(Vector3(c - 1. if es_petalo else c * 2. - 1., h, 0.))
	v.append(Vector3(0., 1., 0.))
	var punta := v.size() - 1
	for i in filas.size():
		for c in cols - 1:
			var a := i * cols + c
			if i < filas.size() - 1: t.append_array([a, a + 1, a + cols, a + 1, a + cols + 1, a + cols])
			else: t.append_array([a, a + 1, punta])
	var n := PackedVector3Array()
	n.resize(v.size())
	n.fill(Vector3.UP)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_NORMAL] = n
	arr[Mesh.ARRAY_INDEX] = t
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	return am


## Reparte los pelos sobre los triángulos y llena el buffer del MultiMesh (20 floats por pelo)
func _sembrar(m: Mesh, f: Dictionary) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = semilla
	var ruido := FastNoiseLite.new()
	ruido.noise_type = FastNoiseLite.TYPE_SIMPLEX
	ruido.fractal_type = FastNoiseLite.FRACTAL_NONE
	ruido.frequency = f.esc_mechon / escala * .6
	ruido.seed = semilla
	var dens: float = f.densidad * densidad / (escala * escala)
	var datos: Array[Array] = []
	var total := 0.0
	for s in m.get_surface_count():
		var a := m.surface_get_arrays(s)
		var P: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
		var I: PackedInt32Array = a[Mesh.ARRAY_INDEX] if a[Mesh.ARRAY_INDEX] != null else PackedInt32Array(range(P.size()))
		var cuota := PackedFloat32Array()
		cuota.resize(I.size() / 3)
		for t in cuota.size():
			var p0 := P[I[t * 3]]
			cuota[t] = (P[I[t * 3 + 1]] - p0).cross(P[I[t * 3 + 2]] - p0).length() * .5 * dens
			total += cuota[t]
		datos.append([a, I, cuota])
	var n := int(total)
	if n < 1: return PackedFloat32Array()
	# salto sin divisores en común con n: dibujar solo los primeros N adelgaza el pelo parejo
	var salto := int(n * .618034) | 1
	while salto > 1 and _mcd(salto, n) != 1: salto += 2
	var buf := PackedFloat32Array()
	buf.resize(n * 20)
	var caos: float = f.caos
	var caida: float = f.caida
	var variar: float = f.variar
	var sueltos: float = f.sueltos
	var mec: float = f.mechon * 1.6
	var base := color.srgb_to_linear()
	var q := 0
	var deuda := 0.0
	for d in datos:
		var a: Array = d[0]
		var I: PackedInt32Array = d[1]
		var cuota: PackedFloat32Array = d[2]
		var P: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
		var N: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
		var con_color: bool = a[Mesh.ARRAY_COLOR] != null and not malla_simple
		var con_uv: bool = a[Mesh.ARRAY_TEX_UV] != null and not malla_simple
		var C: PackedColorArray = a[Mesh.ARRAY_COLOR] if con_color else PackedColorArray()
		var U: PackedVector2Array = a[Mesh.ARRAY_TEX_UV] if con_uv else PackedVector2Array()
		for t in cuota.size():
			deuda += cuota[t]
			while deuda >= 1.0 and q < n:
				deuda -= 1.0
				var i0 := I[t * 3]
				var i1 := I[t * 3 + 1]
				var i2 := I[t * 3 + 2]
				var u := rng.randf()
				var v := rng.randf()
				if u + v > 1.0:
					u = 1.0 - u
					v = 1.0 - v
				var w := 1.0 - u - v
				var p := P[i0] * w + P[i1] * u + P[i2] * v
				var nr := (N[i0] * w + N[i1] * u + N[i2] * v).normalized()
				var co := (C[i0] * w + C[i1] * u + C[i2] * v) if con_color else base
				var ex := (U[i0] * w + U[i1] * u + U[i2] * v) if con_uv else Vector2.ONE
				var l := ex.y
				for k in claros: l *= smoothstep(k.w * .85, k.w * 1.45, p.distance_to(Vector3(k.x, k.y, k.z)))
				if l < .06: l = 0.
				# peinado = dirección + caída + mechones + caos, pegado a la superficie
				var m1 := ruido.get_noise_3dv(p)
				var m2 := ruido.get_noise_3d(p.x + 31., p.y + 7., p.z - 13.)
				var m3 := ruido.get_noise_3d(p.x - 17., p.y + 51., p.z + 5.)
				var ang := rng.randf() * TAU
				var z := rng.randf() * 2. - 1.
				var r := sqrt(1. - z * z) * caos
				var le := peine + Vector3(m1 * mec + cos(ang) * r, m2 * mec + z * caos - caida, m3 * mec + sin(ang) * r)
				le = (le - nr * le.dot(nr)).limit_length(1.9)
				var suelto := rng.randf() < sueltos
				l *= (1. - variar * rng.randf() + m1 * mec * .3) * (1.7 if suelto else 1.)
				var luz := 1. + (rng.randf() - .5) * .34 + m2 * .12 + (.25 if suelto else 0.)
				var cal := (rng.randf() - .5) * .1
				var b := nr.cross(le if le.length_squared() > 1e-6 else Vector3(.9, .3, .3)).normalized()
				var j := (q * salto % n) * 20
				buf[j] = le.x
				buf[j + 1] = nr.x
				buf[j + 2] = b.x
				buf[j + 3] = p.x
				buf[j + 4] = le.y
				buf[j + 5] = nr.y
				buf[j + 6] = b.y
				buf[j + 7] = p.y
				buf[j + 8] = le.z
				buf[j + 9] = nr.z
				buf[j + 10] = b.z
				buf[j + 11] = p.z
				buf[j + 12] = co.r * luz * (1. + cal)
				buf[j + 13] = co.g * luz
				buf[j + 14] = co.b * luz * (1. - cal)
				buf[j + 15] = 1.
				buf[j + 16] = rng.randf()
				buf[j + 17] = maxf(l, 0.)
				buf[j + 18] = ex.x
				q += 1
	return buf


static func _mcd(a: int, b: int) -> int:
	while b != 0:
		var t := b
		b = a % b
		a = t
	return a
