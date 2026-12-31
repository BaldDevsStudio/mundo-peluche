extends Node3D
## Escena mínima de peluche armada por código. Necesita formas/piso.glb, formas/cuerpo.glb y formas/cabeza.glb (scripts/a-glb.mjs).

var mundo := MundoPeluche.new()
var quien := Vector3(5.6, 0., 1.6)
var farol := OmniLight3D.new()


func forma(ruta: String) -> MeshInstance3D:
	var escena: Node = (load(ruta) as PackedScene).instantiate()
	var origen: MeshInstance3D = escena.find_children("*", "MeshInstance3D", true, false)[0]
	var m := MeshInstance3D.new()
	m.mesh = origen.mesh
	escena.free()
	return m


func pelar(m: MeshInstance3D, fibra: Peluche.Fibra, op := {}) -> Peluche:
	var p := Peluche.new()
	p.fibra = fibra
	for k: String in op: p.set(k, op[k])
	m.add_child(p)  # al entrar al árbol se peina solo
	return p


func _ready() -> void:
	add_child(mundo)
	var piso := forma("res://formas/piso.glb")
	add_child(piso)
	pelar(piso, Peluche.Fibra.PASTO, { escala = .8, pisable = true })
	piso.create_trimesh_collision()  # para que un CharacterBody3D camine encima

	var gigante := Node3D.new()
	gigante.position = Vector3(-2.4, 2.4, -16.5)
	gigante.scale = Vector3.ONE * .66
	add_child(gigante)
	var cuerpo := forma("res://formas/cuerpo.glb")
	gigante.add_child(cuerpo)
	pelar(cuerpo, Peluche.Fibra.MELENA)
	var cabeza := forma("res://formas/cabeza.glb")
	cabeza.position = Vector3(0, 9, 2.4)
	cabeza.rotation = Vector3(.08, .3, 0)
	gigante.add_child(cabeza)
	pelar(cabeza, Peluche.Fibra.MELENA, { escala = .85, claros = [Vector4(-1.95, .95, 3.9, 1.25), Vector4(1.95, .95, 3.9, 1.25)] as Array[Vector4] })

	# cualquier malla sirve: aquí una esfera de Godot sin datos
	var bola := MeshInstance3D.new()
	bola.mesh = SphereMesh.new()
	bola.scale = Vector3.ONE * 2.
	bola.position = Vector3(9, 3.2, 4)
	add_child(bola)
	pelar(bola, Peluche.Fibra.PETALO, { malla_simple = true, color = Color("5a7fe0"), escala = .5 })

	farol.light_color = Color("ffbe6a")  # las luces de Godot iluminan el pelo sin hacer nada más
	farol.omni_range = 9.
	farol.position = quien + Vector3(0, 4.2, 0)
	add_child(farol)

	var cam := Camera3D.new()
	cam.fov = 32.
	cam.position = Vector3(18, 9.4, 26)
	add_child(cam)
	cam.look_at(Vector3(1.8, 6.6, -5.5))
	mundo.poner("noche")


func _process(_dt: float) -> void:
	mundo.pisar(quien, .75)
