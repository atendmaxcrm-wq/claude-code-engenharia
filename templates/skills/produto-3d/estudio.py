"""estudio.py: roda DENTRO do Blender (quem chama é o produto.py). Modela o produto, acende o estúdio, põe a câmera e renderiza quadros.
O roteiro é um JSON: veja exemplo/roteiro.json e a tabela no SKILL.md. Medidas em metros x10 (um frasco de 10 cm tem altura 1.0)."""
import bpy, json, math, os, random, sys
from mathutils import Vector

A = sys.argv[sys.argv.index("--") + 1:]; R = json.load(open(A[0], encoding="utf-8")); PASTA = os.path.dirname(os.path.abspath(A[0])); SAIDA = A[1]; MODO = A[2]      # MODO: "12,48" (quadros) ou "0-119" (faixa)
ESC = float(A[3]) if len(A) > 3 else 1.0; AM = int(A[4]) if len(A) > 4 else R.get("amostras", 96); FPS = R.get("fps", 24)
bpy.ops.wm.read_factory_settings(use_empty=True); C = bpy.context; cena = C.scene
hexa = lambda h: tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)) + (1.0,)


# ------------------------------------------------------------------ materiais
def material(nome, tipo="plastico", cor="#202228", rugoso=None, imagem=None):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; v = lambda k, x: k in b.inputs and setattr(b.inputs[k], "default_value", x); v("Base Color", hexa(cor))
    if tipo == "vidro": v("Transmission Weight", 1.0); v("Roughness", 0.0 if rugoso is None else rugoso); v("IOR", 1.47)
    elif tipo == "liquido": v("Transmission Weight", 1.0); v("Roughness", 0.0); v("IOR", 1.34)
    elif tipo == "metal": v("Metallic", 1.0); v("Roughness", .22 if rugoso is None else rugoso)
    elif tipo == "escovado": v("Metallic", 1.0); v("Roughness", .34 if rugoso is None else rugoso); v("Anisotropic", .75)
    elif tipo == "pintura": v("Roughness", .32 if rugoso is None else rugoso); v("Coat Weight", 1.0); v("Coat Roughness", .04)
    elif tipo == "papel": v("Roughness", .82 if rugoso is None else rugoso)
    elif tipo == "fosco": v("Roughness", .62 if rugoso is None else rugoso); v("Sheen Weight", .15)
    else: v("Roughness", .28 if rugoso is None else rugoso); v("Coat Weight", .35)
    if imagem:
        n = m.node_tree; t = n.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(PASTA, imagem)); t.extension = "CLIP"; n.links.new(t.outputs["Color"], b.inputs["Base Color"]); n.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
    return m


# ------------------------------------------------------------------ modelagem
def torno(nome, perfil, mat, lados=128, chanfro=.012, pai=None):
    """gira um perfil [(raio, altura), ...] em volta do eixo: frasco, lata, pote, tampa, lente. Quina ganha chanfro, que é o que pega luz."""
    P = []; n = len(perfil)
    for i, (r, z) in enumerate(perfil):
        p = Vector((r, z))
        if 0 < i < n - 1 and chanfro:
            a, b = Vector(perfil[i - 1]) - p, Vector(perfil[i + 1]) - p
            if a.length > 1e-5 and b.length > 1e-5 and a.angle(b) < 2.75:
                c = min(chanfro, a.length * .45, b.length * .45); pa, pb = p + a.normalized() * c, p + b.normalized() * c; P += [tuple(pa.lerp(p, t).lerp(p.lerp(pb, t), t)) for t in (0, .25, .5, .75, 1)]; continue
        P.append((r, z))
    V, F = [], []; k = len(P)
    for j in range(lados):
        a = 2 * math.pi * j / lados; V += [(max(r, 1e-5) * math.cos(a), max(r, 1e-5) * math.sin(a), z) for r, z in P]
    for j in range(lados):
        for i in range(k - 1): F.append((j * k + i, (j + 1) % lados * k + i, (j + 1) % lados * k + i + 1, j * k + i + 1))
    me = bpy.data.meshes.new(nome); me.from_pydata(V, [], F); me.validate(); me.update(); o = bpy.data.objects.new(nome, me); C.collection.objects.link(o); me.materials.append(mat); arruma(o); o.parent = pai; return o


def arruma(o, liso=True):
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=2e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    for p in o.data.polygons: p.use_smooth = liso


def bloco(nome, dim, mat, chanfro=.03, seg=5, pai=None, z=0.):
    import bmesh
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1); [setattr(v, "co", Vector((v.co.x * dim[0], v.co.y * dim[1], (v.co.z + .5) * dim[2] + z))) for v in b.verts]
    if chanfro: bmesh.ops.bevel(b, geom=list(b.edges), offset=chanfro, segments=seg, profile=.5, affect="EDGES")
    me = bpy.data.meshes.new(nome); b.to_mesh(me); b.free(); o = bpy.data.objects.new(nome, me); C.collection.objects.link(o); me.materials.append(mat); arruma(o); o.parent = pai; return o


def rotulo(nome, raio, z0, z1, mat, abre=360, pai=None, lados=160):
    """casca fininha em volta do cilindro com a arte: a imagem ocupa `abre` graus, de frente para a câmera"""
    V, F, U = [], [], []; a0 = math.radians(-90 - abre / 2)
    for j in range(lados + 1): a = a0 + math.radians(abre) * j / lados; V += [(raio * math.cos(a), raio * math.sin(a), z0), (raio * math.cos(a), raio * math.sin(a), z1)]; U += [(j / lados, 0), (j / lados, 1)]
    for j in range(lados): F.append((2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1))
    return casca(nome, V, F, U, mat, pai)


def placa(nome, larg, alt, y, z, mat, pai=None): return casca(nome, [(-larg / 2, y, z), (larg / 2, y, z), (larg / 2, y, z + alt), (-larg / 2, y, z + alt)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], mat, pai)


def casca(nome, V, F, U, mat, pai):
    me = bpy.data.meshes.new(nome); me.from_pydata(V, [], F); uv = me.uv_layers.new(name="u"); [setattr(uv.data[l], "uv", U[me.loops[l].vertex_index]) for p in me.polygons for l in p.loop_indices]; o = bpy.data.objects.new(nome, me); C.collection.objects.link(o); me.materials.append(mat); o.parent = pai
    for p in me.polygons: p.use_smooth = True
    return o


def gotas(raio, z0, z1, n, mat, pai, semente=3):
    """gotinhas de gelado: tamanhos bem diferentes, sem encostar"""
    r = random.Random(semente); L = []; import bmesh
    b = bmesh.new()
    for _ in range(n * 6):
        if len(L) >= n: break
        t = .004 + .019 * r.random() ** 3.2; a, z = r.uniform(0, 2 * math.pi), r.uniform(z0, z1)
        if any(((a - x) % (2 * math.pi) * raio) ** 2 + (z - y) ** 2 < (t + q) ** 2 * 1.3 for x, y, q in L): continue
        L.append((a, z, t)); g = bmesh.ops.create_icosphere(b, subdivisions=2 if t > .010 else 1, radius=t); c = Vector((math.cos(a), math.sin(a), 0)); d = Vector((-math.sin(a), math.cos(a), 0)); q = 1 + r.random() * .5
        for v in g["verts"]: p = v.co.copy(); v.co = c * (raio + p.x * .55) + d * p.y + Vector((0, 0, z + p.z * q))
    me = bpy.data.meshes.new("gotas"); b.to_mesh(me); b.free(); o = bpy.data.objects.new("gotas", me); C.collection.objects.link(o); me.materials.append(mat); arruma(o); o.parent = pai; o.visible_shadow = False; return o


# ------------------------------------------------------------------ produtos: cada um devolve (raiz, altura, peças na ordem de baixo para cima)
def produto(p):
    r = bpy.data.objects.new(p.get("nome", p["tipo"]), None); C.collection.objects.link(r); t = p["tipo"]; cor = p.get("cor", "#1B2A6B"); cor2 = p.get("cor2", "#C9CDD6"); h = p.get("altura", 1.0); art = p.get("rotulo"); M = lambda n, *a, **k: material(f"{r.name}-{n}", *a, **k)
    if t == "lata":
        a = p.get("raio", .27 * h); m, f = M("corpo", "metal" if not p.get("fosca") else "fosco", cor, .20), M("aro", "metal", "#D5D8DE", .16); X = [torno("corpo", [(0, .012 * h), (a * .72, .012 * h), (a * .78, 0), (a * .86, 0), (a, .055 * h), (a, .90 * h), (a * .86, .965 * h), (a * .86, .985 * h)], m, pai=r), torno("tampa", [(a * .86, .985 * h), (a * .875, 1.0 * h), (a * .85, 1.0 * h), (a * .82, .975 * h), (0, .975 * h)], f, pai=r), bloco("anel", (a * .5, a * .28, .012 * h), f, .004, 2, r, .982 * h)]
        if art: X.append(rotulo("arte", a * 1.0015, .062 * h, .895 * h, M("arte", "pintura", imagem=art), p.get("abre", 360), r))
        if p.get("gotas"): X.append(gotas(a * 1.002, .07 * h, .89 * h, p["gotas"], M("agua", "liquido", "#FFFFFF"), r))
    elif t == "frasco":                                    # perfume ou sérum: bloco de vidro grosso, líquido dentro, tampa de metal
        w, d = p.get("largura", .62 * h), p.get("fundo", .30 * h); v = M("vidro", "vidro", p.get("vidro", "#FFFFFF")); X = [bloco("vidro", (w, d, h * .72), v, .035 * h, 6, r), bloco("liquido", (w * .84, d * .70, h * .50), M("liquido", "liquido", cor), .02 * h, 5, r, .075 * h), torno("gola", [(0, .72 * h), (.10 * h, .72 * h), (.10 * h, .78 * h), (0, .78 * h)], M("gola", "metal", cor2, .15), pai=r), bloco("tampa", (w * .46, d * .86, .24 * h), M("tampa", p.get("tampa", "metal"), cor2), .012 * h, 4, r, .775 * h)]
        if art: X.append(placa("arte", w * .62, w * .62 * p.get("prop", .5), -d / 2 - .0015, h * .27, M("arte", "papel", imagem=art), r))
    elif t == "pote":
        a = p.get("raio", .46 * h); X = [torno("corpo", [(0, 0), (a, 0), (a, .60 * h), (a * .93, .62 * h), (0, .62 * h)], M("corpo", p.get("material", "pintura"), cor), chanfro=.03 * h, pai=r), torno("tampa", [(0, .635 * h), (a * 1.01, .635 * h), (a * 1.01, h), (0, h)], M("tampa", "escovado", cor2), chanfro=.025 * h, pai=r)]
        if art: X.append(rotulo("arte", a * 1.002, .10 * h, .54 * h, M("arte", "papel", imagem=art), p.get("abre", 120), r))
    elif t == "garrafa":
        a = p.get("raio", .14 * h); X = [torno("vidro", [(0, 0), (a, 0), (a, .60 * h), (a * .42, .78 * h), (a * .40, .93 * h), (a * .46, .935 * h), (a * .46, .955 * h), (a * .30, .955 * h), (a * .30, .79 * h), (a * .90, .59 * h), (a * .90, .02 * h), (0, .02 * h)], M("vidro", "vidro", p.get("vidro", "#27421F")), chanfro=.012 * h, pai=r), torno("liquido", [(0, .022 * h), (a * .885, .022 * h), (a * .885, .575 * h), (0, .575 * h)], M("liquido", "liquido", cor), pai=r), torno("tampa", [(0, .957 * h), (a * .50, .957 * h), (a * .50, h), (0, h)], M("tampa", "metal", cor2), chanfro=.006 * h, pai=r)]
        if art: X.append(rotulo("arte", a * 1.003, .16 * h, .46 * h, M("arte", "papel", imagem=art), p.get("abre", 200), r))
    elif t == "tubo": a = p.get("raio", .17 * h); X = [torno("tampa", [(0, 0), (a * .92, 0), (a * .92, .22 * h), (0, .22 * h)], M("tampa", "plastico", cor2), chanfro=.012 * h, pai=r), torno("corpo", [(0, .225 * h), (a, .225 * h), (a, .92 * h), (a * .98, .95 * h), (0, .95 * h)], M("corpo", "fosco", cor), chanfro=.012 * h, pai=r)] + ([rotulo("arte", a * 1.002, .32 * h, .86 * h, M("arte", "papel", imagem=art), p.get("abre", 150), r)] if art else [])
    elif t == "caixa": w, d = p.get("largura", .7 * h), p.get("fundo", .25 * h); X = [bloco("caixa", (w, d, h), M("caixa", p.get("material", "papel"), cor), .008 * h, 3, r)] + ([placa("arte", w * .96, h * .96, -d / 2 - .001, h * .02, M("arte", "papel", imagem=art), r)] if art else [])
    elif t == "celular":
        w, d = .485 * h, .052 * h; X = [bloco("corpo", (w, d, h), M("corpo", "escovado", cor2), .024 * h, 6, r), bloco("vidro", (w * .985, .002 * h, h * .985), M("vidro", "pintura", "#050608", .05), .0, 1, r)]; X[1].location.y = -d / 2 - .0005; X.append(placa("tela", w * .935, h * .955, -d / 2 - .0026 * h, h * .0225, tela(M("tela", "papel", imagem=art), art) if art else M("tela", "plastico", "#101218"), r))
    elif t == "arquivo":
        f = os.path.join(PASTA, p["arquivo"]); antes = set(bpy.data.objects); e = f.lower().rsplit(".", 1)[-1]; {"glb": lambda: bpy.ops.import_scene.gltf(filepath=f), "gltf": lambda: bpy.ops.import_scene.gltf(filepath=f), "obj": lambda: bpy.ops.wm.obj_import(filepath=f), "stl": lambda: bpy.ops.wm.stl_import(filepath=f), "fbx": lambda: bpy.ops.import_scene.fbx(filepath=f)}[e](); N = [o for o in bpy.data.objects if o not in antes]; C.view_layer.update(); B = [o.matrix_world @ Vector(c) for o in N if o.type == "MESH" for c in o.bound_box]; mi, ma = Vector([min(b[i] for b in B) for i in range(3)]), Vector([max(b[i] for b in B) for i in range(3)]); k = h / (ma.z - mi.z); base = bpy.data.objects.new("ajuste", None); C.collection.objects.link(base); base.parent = r; base.scale = (k,) * 3; base.location = (-(mi.x + ma.x) / 2 * k, -(mi.y + ma.y) / 2 * k, -mi.z * k); X = [o for o in N if o.type == "MESH"]; [setattr(o, "parent", base) for o in N if o.parent is None]
    else: raise SystemExit("tipo desconhecido: " + t)
    r.location = Vector(p.get("lugar", (0, 0, 0))); r.rotation_euler.z = math.radians(p.get("gira", 0)); return r, h, X


def tela(m, img): b = m.node_tree.nodes["Principled BSDF"]; t = next(n for n in m.node_tree.nodes if n.type == "TEX_IMAGE"); m.node_tree.links.new(t.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1.1; return m


# ------------------------------------------------------------------ estúdio
def luz(nome, lugar, alvo, tam, forca, cor=(1, 1, 1)):
    d = bpy.data.lights.new(nome, "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = tam; d.energy = forca; d.color = cor; o = bpy.data.objects.new(nome, d); C.collection.objects.link(o); o.location = lugar; o.rotation_euler = (Vector(alvo) - Vector(lugar)).to_track_quat("-Z", "Y").to_euler(); o.parent = LUZES; o.visible_camera = False; return o


def so_no_produto(*L):                                     # a luminária não aparece no reflexo do chão nem da parede
    if "sop" not in bpy.data.collections: c = bpy.data.collections.new("sop"); [c.objects.link(o) for _, _, X in PRODS for o in X]
    for o in L:
        if hasattr(o, "light_linking"): o.light_linking.receiver_collection = bpy.data.collections["sop"]


def estudio(tipo, cor, alt):
    w = bpy.data.worlds.new("w"); cena.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; claro = tipo == "claro"; bg.inputs[0].default_value = (.80, .83, .88, 1) if claro else (.004, .005, .008, 1); bg.inputs[1].default_value = .55 if claro else 1.0
    P = [(-9, 0), (3.2, 0)] + [(3.2 + 1.6 * math.sin(a), 1.6 - 1.6 * math.cos(a)) for a in [math.pi / 2 * i / 14 for i in range(1, 15)]] + [(4.8, 9)]; V = [(x, y, z) for x in (-14, 14) for y, z in P]; k = len(P); me = bpy.data.meshes.new("fundo"); me.from_pydata(V, [], [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)]); o = bpy.data.objects.new("fundo", me); C.collection.objects.link(o); [setattr(p, "use_smooth", True) for p in me.polygons]
    m = material("fundo", "papel" if claro else "plastico", cor or ("#E9ECF2" if claro else "#07080B"), .55 if claro else .16); me.materials.append(m); H = alt; c = (0, 0, H * .5)
    if claro: luz("chave", (-3.2, -3.4, 4.2), c, (3, 3), 210); luz("contra", (3.4, 1.6, 2.4), c, (1, 3), 90); luz("topo", (0, 0, 5), c, (4, 4), 130)
    else:                                                  # contorno de um lado e do outro, topo macio, e quase nada de frente: é o escuro que vende o brilho
        so_no_produto(luz("fita-esq", (-1.9 * H - .6, .7, H * .75), c, (.32, 3.2 * H), 95 * H, (.86, .92, 1)), luz("fita-dir", (1.9 * H + .6, .5, H * .7), c, (.22, 3.0 * H), 70 * H, (1, .93, .85)), luz("topo", (0, .5, 2.7 * H + .4), c, (1.6 * H, .7), 42 * H), luz("frente", (-1.3, -4.2, 2.1 * H), c, (1.4, 1.4), 60 * H)); p_ = luz("poca", (0, -.2, 3 * H), (0, 0, 0), (.8 * H, .8 * H), R.get("chao", 9) * H); p_.visible_glossy = False


def clarao(p, r, h):
    """painel atrás do vidro, forte no meio e apagado na borda. Só quem é transparente enxerga: o vidro acende e o fundo continua preto"""
    o = casca("clarao", [(-h, 0, -h), (h, 0, -h), (h, 0, h), (-h, 0, h)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], bpy.data.materials.new("clarao"), None); o.location = r.location + Vector((0, h * .9, h * .42)); m = o.data.materials[0]; m.use_nodes = True; n = m.node_tree; n.nodes.clear(); N = lambda t: n.nodes.new("ShaderNode" + t)
    uv, mp, gr, cu, em, tr, mx, sa = N("TexCoord"), N("Mapping"), N("TexGradient"), N("Math"), N("Emission"), N("BsdfTransparent"), N("AddShader"), N("OutputMaterial"); mp.inputs["Location"].default_value = (-.5 * 5.2, -.44 * 3.4, 0); mp.inputs["Scale"].default_value = (5.2, 3.4, 1); gr.gradient_type = "SPHERICAL"; cu.operation = "POWER"; cu.inputs[1].default_value = 1.25; k = N("Math"); k.operation = "MULTIPLY"; k.inputs[1].default_value = R.get("luz_no_vidro", .8); em.inputs["Color"].default_value = (1, .97, .92, 1); L = n.links.new
    L(uv.outputs["UV"], mp.inputs[0]); L(mp.outputs[0], gr.inputs[0]); L(gr.outputs[1], cu.inputs[0]); L(cu.outputs[0], k.inputs[0]); L(k.outputs[0], em.inputs["Strength"]); L(em.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(mx.outputs[0], sa.inputs[0]); o.visible_camera = o.visible_glossy = o.visible_diffuse = o.visible_shadow = False; return o


# ------------------------------------------------------------------ câmera e movimento
def anima(o, prop, L, i=-1):                               # L: [(segundo, valor)], sempre entrando e saindo macio
    for s, v in L: setattr(o, prop, v) if i < 0 else getattr(o, prop).__setitem__(i, v); o.keyframe_insert(prop, frame=round(s * FPS), index=i)


def filmar(T):
    """um plano por vez: {produto, dura, quadro, alvo, altura, altura_fim, de, ate, aproxima, lente, abertura, explode, gira, junto, luz_larga}
    quadro = quantas alturas do produto cabem na tela (1.3 = inteiro com folga; .5 = detalhe). A distância sai da lente, então trocar a lente muda só a perspectiva."""
    cam = bpy.data.cameras.new("cam"); o = bpy.data.objects.new("cam", cam); C.collection.objects.link(o); cena.camera = o; al = bpy.data.objects.new("alvo", None); C.collection.objects.link(al); k = o.constraints.new("TRACK_TO"); k.target = al; k.track_axis, k.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"; cam.dof.use_dof = True; q = 0; C.view_layer.update()
    for n, t in enumerate(T):
        d = round(t.get("dura", 3) * FPS); r, H, X = PRODS[t.get("produto", 0)]; c = r.location + Vector(t.get("alvo", (0, 0, H * .5))); W_, H_ = R.get("formato", [1920, 1080]); D = t.get("quadro", 1.35) * H / (2 * (18 / t.get("lente", 85)) * H_ / max(W_, H_)); fundo_ = max([max(o_.dimensions.y, .02) for o_ in X if o_.type == "MESH"] + [.1]) / 2; a0, a1 = t.get("de", -20), t.get("ate", 20); z0, z1 = t.get("altura", H * .65), t.get("altura_fim", t.get("altura", H * .65)); ap = t.get("aproxima", 1.0); passos = 12
        for i in range(passos + 1):
            u = i / passos; e = u * u * (3 - 2 * u) * .75 + u * .25; a = math.radians(a0 + (a1 - a0) * e - 90); L = D * (1 + (ap - 1) * e); f = q + round((d - 1) * u); o.location = c + Vector((math.cos(a) * L, math.sin(a) * L, z0 + (z1 - z0) * e - c.z + r.location.z)); al.location = c; o.keyframe_insert("location", frame=f); al.keyframe_insert("location", frame=f); cam.dof.focus_distance = max(.2, L - fundo_); cam.dof.keyframe_insert("focus_distance", frame=f)
        cam.lens = t.get("lente", 85); cam.dof.aperture_fstop = t.get("abertura", 11) / 10; vis = {t.get("produto", 0), *t.get("junto", [])}; LUZES.location = r.location; LUZES.scale = (t.get("luz_larga", 1.0),) * 3
        for f in (q, q + d - 1):                           # começo e fim: nada escorrega de um plano para o outro
            cam.keyframe_insert("lens", frame=f); cam.dof.keyframe_insert("aperture_fstop", frame=f); LUZES.keyframe_insert("location", frame=f); LUZES.keyframe_insert("scale", frame=f)
            for l in LUZES.children: l.data["base"] = l.data.get("base", l.data.energy); l.data.energy = l.data["base"] * t.get("luz_larga", 1.0) ** 2; l.data.keyframe_insert("energy", frame=f)      # luz mais longe, luz mais forte
            for i, (_, _, Y) in enumerate(PRODS):
                for y in Y + CLARAO.get(i, []): y.hide_render = i not in vis; y.keyframe_insert("hide_render", frame=f)
        if t.get("explode"):                               # peças se afastam no eixo e voltam: mostra do que é feito
            nm = lambda x: x.name.split(".")[0]; corpo = next((x for x in X if nm(x) in ("corpo", "vidro", "caixa")), X[0]); meio = [x for x in X if nm(x) not in ("arte", "gotas", "liquido", "tela")]; m = 0 if corpo is meio[0] else (len(meio) - 1) / 2; segue = [x for x in X if x not in meio]      # rótulo, gota e líquido vão com o corpo
            for i, x in [*enumerate(meio), *((meio.index(corpo), x) for x in segue)]: z = x.location.z; dz = (i - m) * t["explode"]; [(setattr(x.location, "z", z + dz * k_), x.keyframe_insert("location", index=2, frame=q + round(d * u))) for u, k_ in ((0, 0), (.42, 1), (.62, 1), (1, 0))]
        if t.get("gira"): z = r.rotation_euler.z; r.keyframe_insert("rotation_euler", index=2, frame=q); r.rotation_euler.z = z + math.radians(t["gira"]); r.keyframe_insert("rotation_euler", index=2, frame=q + d - 1)
        if n: cena.timeline_markers.new(f"p{n}", frame=q)
        q += d
    for b in bpy.data.actions:                             # corte seco entre planos: a câmera não desliza de um para o outro
        for c_ in getattr(b, "fcurves", []):
            for k_ in c_.keyframe_points: k_.interpolation = "LINEAR" if "location" in c_.data_path and "cam" in b.name.lower() else k_.interpolation
    return q


LUZES = bpy.data.objects.new("luzes", None); C.collection.objects.link(LUZES); PRODS = [produto(p) for p in R["produtos"]]; CLARAO = {i: [clarao(p, PRODS[i][0], PRODS[i][1])] for i, p in enumerate(R["produtos"]) if p["tipo"] in ("frasco", "garrafa") or p.get("transparente")}; estudio(R.get("estudio", "preto"), R.get("fundo"), max(h for _, h, _ in PRODS)); TOTAL = filmar(R["planos"]) if not R.get("coreografia") else (exec(compile(open(os.path.join(PASTA, R["coreografia"]), encoding="utf-8").read(), R["coreografia"], "exec"), globals()), coreografar())[1]; cena.frame_start, cena.frame_end = 0, TOTAL - 1
W, H = R.get("formato", [1920, 1080]); cena.render.resolution_x, cena.render.resolution_y = W, H; cena.render.resolution_percentage = max(5, int(ESC * 100)); cena.render.fps = FPS; cena.render.engine = "CYCLES"; cy = cena.cycles; cy.samples = AM; cy.use_denoising = True; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.max_bounces = 14; cy.transmission_bounces = 12; cy.caustics_refractive = cy.caustics_reflective = False; cy.sample_clamp_indirect = 6; cena.render.use_motion_blur = MODO.count("-") > 0; cena.render.motion_blur_shutter = .4; cena.render.use_persistent_data = True
cena.view_settings.view_transform = "AgX"; cena.view_settings.look = R.get("revelacao", "AgX - Medium High Contrast"); cena.view_settings.exposure = R.get("exposicao", 0.0)
if os.environ.get("USA_GPU", "1") == "1":
    pr = bpy.context.preferences.addons["cycles"].preferences
    for tipo in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
        try: pr.compute_device_type = tipo; pr.get_devices(); g = [d for d in pr.devices if d.type == tipo]
        except Exception: g = []
        if g: [setattr(d, "use", d.type == tipo) for d in pr.devices]; cy.device = "GPU"; print("placa de video:", tipo, [d.name for d in g]); break
if os.environ.get("NUCLEOS"): cena.render.threads_mode = "FIXED"; cena.render.threads = int(os.environ["NUCLEOS"])
def troca(a, b):                                           # no Windows o antivírus segura o arquivo novo por um instante: tenta de novo em vez de parar o render
    import time
    for i in range(40):
        try: return os.replace(a, b)
        except PermissionError: time.sleep(.25)
    os.replace(a, b)


cena.render.image_settings.file_format = "PNG"; os.makedirs(SAIDA, exist_ok=True); L = [int(x) for x in MODO.split(",")] if "-" not in MODO else list(range(*[int(x) + i for i, x in enumerate(MODO.split("-"))])); print("TOTAL DE QUADROS", TOTAL)
for f in L:
    arq = os.path.join(SAIDA, f"q{f:05d}.png")
    if f >= TOTAL or os.path.exists(arq): continue
    cena.frame_set(f); ant = max([m.frame for m in cena.timeline_markers if m.frame <= f] or [0]); cena.render.use_motion_blur = "-" in MODO and f not in (ant, ant - 1) and not any(m.frame == f + 1 for m in cena.timeline_markers); cena.render.filepath = arq + ".tmp.png"; bpy.ops.render.render(write_still=True); troca(arq + ".tmp.png", arq); print("QUADRO", f, flush=True)
if "--salvar" in A: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SAIDA, "cena.blend"))
