"""coreografia.py: o filme escrito em BATIDAS (138 BPM). Roda dentro do estudio.py, que já modelou os produtos e acendeu as luzes.
Tudo é calculado quadro a quadro: mude um número aqui e o filme muda. t = batida (0 a 32). A batida pesada da música entra no 12."""
BPM, BATIDAS, DROP = 138, 32, 12; QB = 60 / BPM * FPS; LATA, FRASCO, POTE = 0, 1, 2; RAIZ = [p[0] for p in PRODS]; PECA = [p[2] for p in PRODS]
cl = lambda v, a=0., b=1.: max(a, min(b, v)); mix = lambda a, b, p: a + (b - a) * p


def bez(x, x1, y1, x2, y2):
    x = cl(x); a, b = 0., 1.
    if x in (0., 1.): return x
    for _ in range(22): u = (a + b) / 2; q = 1 - u; a, b = (u, b) if 3 * x1 * u * q * q + 3 * x2 * u * u * q + u ** 3 < x else (a, u)
    u = (a + b) / 2; q = 1 - u; return 3 * y1 * u * q * q + 3 * y2 * u * u * q + u ** 3
pico = lambda x: bez(x, .825, 0, .15, 1); freio = lambda x: bez(x, .2, .7, .1, 1); arranca = lambda x: bez(x, .7, 0, .9, .5)
suave = lambda x: bez(x, .42, 0, .58, 1)
mola = lambda x: 0. if x <= 0 else 1. if x >= 1 else 1 - math.exp(-6 * x) * math.cos(10 * x) * (1 - x)
mv = lambda t, a, b, c=pico: c(cl((t - a) / (b - a)))


# ---------- anel que transforma um produto no outro: cada material ganha um corte por altura, com a borda acesa
def corta(m):
    n = m.node_tree; N = lambda t: n.nodes.new("ShaderNode" + t); L = n.links.new; sa = next(x for x in n.nodes if x.type == "OUTPUT_MATERIAL"); de = sa.inputs[0].links[0].from_socket
    g, sp, co, la, su, mu, ve, bo, em, tr, m1, m2 = N("NewGeometry"), N("SeparateXYZ"), N("Value"), N("Value"), N("Math"), N("Math"), N("Math"), N("Math"), N("Emission"), N("BsdfTransparent"), N("MixShader"), N("MixShader")
    co.name, la.name = "corte", "lado"; su.operation, mu.operation, ve.operation, bo.operation = "SUBTRACT", "MULTIPLY", "GREATER_THAN", "LESS_THAN"; ve.inputs[1].default_value = 0; bo.inputs[1].default_value = .011; em.inputs[0].default_value = (.75, .88, 1, 1); em.inputs[1].default_value = 14
    L(g.outputs["Position"], sp.inputs[0]); L(sp.outputs[2], su.inputs[0]); L(co.outputs[0], su.inputs[1]); L(su.outputs[0], mu.inputs[0]); L(la.outputs[0], mu.inputs[1]); L(mu.outputs[0], ve.inputs[0]); L(mu.outputs[0], bo.inputs[0])
    L(bo.outputs[0], m1.inputs[0]); L(de, m1.inputs[1]); L(em.outputs[0], m1.inputs[2]); L(ve.outputs[0], m2.inputs[0]); L(tr.outputs[0], m2.inputs[1]); L(m1.outputs[0], m2.inputs[2]); L(m2.outputs[0], sa.inputs[0]); return co.outputs[0], la.outputs[0]
CORTES = [[corta(m) for m in {o.data.materials[0].name: o.data.materials[0] for o in X}.values()] for X in PECA]
def aro(raio, fio):
    V, F = [], []; a, b = 160, 10
    for i in range(a):
        for j in range(b): u, v = 2 * math.pi * i / a, 2 * math.pi * j / b; r = raio + fio * math.cos(v); V.append((r * math.cos(u), r * math.sin(u), fio * math.sin(v))); F.append((i * b + j, (i + 1) % a * b + j, (i + 1) % a * b + (j + 1) % b, i * b + (j + 1) % b))
    me = bpy.data.meshes.new("aro"); me.from_pydata(V, [], F); m = bpy.data.materials.new("aro"); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); e = n.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (.8, .9, 1, 1); e.inputs[1].default_value = 16; s = n.nodes.new("ShaderNodeOutputMaterial"); n.links.new(e.outputs[0], s.inputs[0]); me.materials.append(m); o = bpy.data.objects.new("aro", me); C.collection.objects.link(o); return o
ANEL = aro(.46, .0042)


# ---------- água que salta da lata na batida e fica quase parada no ar
rr = random.Random(11); AGUA = material("respingo", "liquido", "#FFFFFF"); _b = AGUA.node_tree.nodes["Principled BSDF"]; _b.inputs["Emission Color"].default_value = (.45, .68, 1, 1); _b.inputs["Emission Strength"].default_value = .022; PINGOS = []
for i in range(190):
    import bmesh
    b_ = bmesh.new(); bmesh.ops.create_icosphere(b_, subdivisions=3, radius=.007 + .025 * rr.random() ** 2.6); me = bpy.data.meshes.new("pingo"); b_.to_mesh(me); b_.free(); me.materials.append(AGUA); o = bpy.data.objects.new("pingo", me); C.collection.objects.link(o); [setattr(p, "use_smooth", True) for p in me.polygons]; o.visible_shadow = False
    a = rr.uniform(0, 2 * math.pi); PINGOS.append((o, a, rr.uniform(.04, .95), rr.uniform(.35, 2.3), rr.uniform(-.2, 1.15), rr.uniform(.8, 1.6)))
    if "sop" in bpy.data.collections: bpy.data.collections["sop"].objects.link(o)                     # sem isto as luzes do produto ignoram a gota


# ---------- câmera, luz que passa e guardar quadro
cam = bpy.data.cameras.new("cam"); CAM = bpy.data.objects.new("cam", cam); C.collection.objects.link(CAM); cena.camera = CAM; ALVO = bpy.data.objects.new("alvo", None); C.collection.objects.link(ALVO); k_ = CAM.constraints.new("TRACK_TO"); k_.target = ALVO; k_.track_axis, k_.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"; cam.dof.use_dof = True
VARRE = luz("varre", (0, -1.6, .5), (0, 0, .5), (.10, 2.4), 60); kv = VARRE.constraints.new("TRACK_TO"); kv.target = ALVO; kv.track_axis, kv.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"; so_no_produto(VARRE); LZ = [(l, l.data.energy) for l in LUZES.children]
def poe(o, p, v, f): setattr(o, p, v); o.keyframe_insert(p, frame=f)
W_, H_ = R.get("formato", [1920, 1080])


def estado(t):
    """devolve tudo que vale na batida t. prod: {índice: (lugar, giro)}; cam: (alvo, graus, altura, quanto cabe na tela, lente, abertura)"""
    E = dict(prod={}, corte={}, anel=None, pinga=None, abre=0., tampa=0., varre=None, larga=1., soco=0., centro=(0, 0, 0), treme=0.); d = .012 * t
    if t < 4:                                              # 1. borda da lata, colado, a luz corre pelo metal
        u = pico(t / 4) * .8 + t / 4 * .2; E["prod"][LATA] = ((0, 0, 0), mix(-60, 25, u)); E["cam"] = ((0, 0, mix(.62, .86, u)), mix(-48, 20, u), mix(.35, 1.30, u), mix(.50, .40, u), 100, 4.0); E["varre"] = mix(-1.7, 1.9, mv(t, .4, 3.4))
    elif t < 8:                                            # 2. perfume, sobe do rótulo à tampa
        v = t - 4; u = pico(v / 4) * .8 + v / 4 * .2; E["prod"][FRASCO] = ((0, 0, 0), mix(24, -10, u)); E["cam"] = ((0, 0, mix(.30, .80, u)), mix(38, -22, u), mix(.10, 1.05, u), mix(.46, .52, u), 105, 4.0); E["varre"] = mix(1.8, -1.8, mv(v, .3, 3.3))
    elif t < 11:                                           # 3. pote: a tampa sobe girando e a câmera acelera para dentro
        v = t - 8; E["prod"][POTE] = ((0, 0, 0), mix(-70, 0, mv(v, 0, 2.2))); E["tampa"] = mv(v, .5, 2.6); E["cam"] = ((0, 0, mix(.25, .36, v / 3)), mix(-30, 14, pico(v / 3) * .7 + v / 3 * .3), mix(.95, .42, mv(v, 0, 2.6)), mix(1.25, .62, arranca(v / 3)), 90, 6.0); E["varre"] = mix(-1.6, 1.6, v / 3)
    elif t < 20:                                           # 4. a lata cai e bate no 12; a água voa; o anel vira a lata em perfume (sem corte)
        v = t - DROP; z = 2.5 * (1 - cl(t - 11) ** 2) if v < 0 else .10 * math.sin(math.pi * cl(v / .8)) + .025 * math.sin(math.pi * cl((v - .8) / .45)); giro = mix(-640, -330, cl(t - 11)) if v < 0 else mix(-330, 22, freio(v / 4.6)); giro -= 0 if v < 2.5 else (v - 2.5) * 3
        q = mix(1.70, 1.24, mv(t, 11.9, 13.6, freio)) - .05 * mv(t, 13.6, 17, lambda x: x) + .20 * mv(t, 15.6, 17.8); az = mix(-58, 34, mv(t, 11.4, 17.4, suave)) + mix(0, -52, mv(t, 16.2, 20.2, suave)) + v * .8
        E["cam"] = ((0, 0, .50), az, mix(.18, .80, mv(t, 11.6, 15.0)) + .75 * mv(t, 15.4, 17.6) - .75 * mv(t, 18.6, 20.4), q, 80, 7.0); E["treme"] = .035 * math.exp(-max(0, v) * 2.4) if v >= 0 else 0; E["pinga"] = v if 0 <= v < 5.2 else None
        c = mix(1.10, -.06, mv(t, 16.3, 19.2, suave)); E["prod"][LATA] = ((0, 0, max(0, z)), giro); E["corte"].update({LATA: (c, -1)} if t >= 16.3 else {})
        if t >= 16.3: E["prod"][FRASCO] = ((0, 0, 0), mix(110, 0, mv(t, 16.3, 19.7, suave))); E["corte"][FRASCO] = (c, 1); E["anel"] = c if t < 19.2 else None
        if t >= 19.2: del E["prod"][LATA]
        E["varre"] = mix(-1.9, 1.9, mv(t, 14, 16.2)) if t < 16.5 else mix(1.9, -1.9, mv(t, 18.4, 20))
    elif t < 24:                                           # 5. o perfume abre em peças e fecha com estalo no 24
        v = t - 20; E["prod"][FRASCO] = ((0, 0, 0), mix(-10, 8, v / 4)); E["abre"] = mv(v, 0, 1.5, freio) * (1 - mv(v, 3.25, 3.95, lambda x: x ** 3)) * (1 + .03 * v); E["cam"] = ((0, 0, mix(.55, .80, mv(v, 0, 1.4, freio)) - .28 * mv(v, 3.2, 4)), mix(27, -25, pico(v / 4) * .7 + v / 4 * .3), mix(1.30, .50, v / 4), mix(1.22, 1.88, mv(v, 0, 1.4, freio)) - .58 * mv(v, 3.2, 4, arranca), 80, 9.0); E["varre"] = mix(-1.9, 1.9, mv(v, 1.2, 3.2))
    elif t < 27:                                           # 6. o anel volta, de baixo para cima, e o perfume vira pote
        v = t - 24; c = mix(-.05, 1.06, mv(v, .10, 2.3, suave)); E["prod"][FRASCO] = ((0, 0, 0), mix(18, 60, v / 3)); E["corte"][FRASCO] = (c, 1); E["prod"][POTE] = ((0, 0, 0), mix(-160, 0, mv(v, .2, 2.7, freio))); E["corte"][POTE] = (c, -1); E["anel"] = c if .10 < v < 2.3 else None; E["treme"] = .02 * math.exp(-v * 3)
        if v >= 2.3: del E["prod"][FRASCO]
        E["cam"] = ((0, 0, mix(.46, .26, mv(v, .6, 2.6))), mix(-30, 24, pico(v / 3) * .7 + v / 3 * .3), 1.15 - .45 * mv(v, 1.6, 3), mix(1.32, .90, mv(v, .5, 2.7)), 85, 7.0); E["varre"] = mix(-1.7, 1.7, mv(v, 1.4, 3))
    else:                                                  # 7. os três: cada um chega numa batida
        v = t - 27; fr, po = mola(v / 1.9), mola((v - 1) / 1.9); E["prod"][LATA] = ((0, 0, 0), mix(-140, 0, mv(v, 0, 1.6, freio)) + v * .8); E["prod"][FRASCO] = ((mix(3.4, .70, fr), .16, .16 * math.sin(math.pi * cl(v / 1.1))), mix(260, 8, mv(v, 0, 1.9, freio)))
        if v > .7: E["prod"][POTE] = ((mix(-3.6, -.72, po), .10, .14 * math.sin(math.pi * cl((v - 1) / 1.1))), mix(-300, 0, mv(v, 1, 2.9, freio)))
        E["cam"] = ((0, 0, .47), mix(-26, 7, mv(v, 0, 2.6)) + v * .9, mix(.22, .80, mv(v, 0, 2.6)), mix(1.15, 1.60, mv(v, 0, 1.5, freio)) - .035 * v, 70, 11.0); E["larga"] = 1.35; E["varre"] = mix(-2.6, 2.6, mv(v, 2.4, 4.4)); E["treme"] = .018 * (math.exp(-abs(v - 1) * 5) if v > 1 else 0) + .018 * (math.exp(-(v - 2) * 5) if v > 2 else 0)
    if t >= DROP: s = (t - DROP) % 2; E["soco"] = .85 * math.exp(-s * 3.2) + (.35 * math.exp(-(s - 1) * 4) if s > 1 else 0)
    return E


def coreografar():
    T = round(BATIDAS * QB); CORTESECO = [math.ceil(b * QB) for b in (4, 8, 11, 20, 24, 27)]; [cena.timeline_markers.new(f"c{f}", frame=f) for f in CORTESECO]; antes = {}
    def vis(o, v, f):
        if antes.get(o.name) != v: antes[o.name] = v; o.hide_render = not v; o.keyframe_insert("hide_render", frame=f)
    base = {o.name: o.location.copy() for X in PECA for o in X}
    for f in range(T):
        t = f / QB; apaga = f >= T - 5; E = estado(t); (cx, cy, cz), az, z, q, lente, ab = E["cam"]; L = q / (2 * (18 / lente) * H_ / max(W_, H_)); a = math.radians(az - 90); tr = E["treme"]; sx, sz = tr * math.sin(t * 29), tr * math.sin(t * 37 + 1)
        poe(CAM, "location", (cx + math.cos(a) * L, cy + math.sin(a) * L, z), f); poe(ALVO, "location", (cx + sx, cy, cz + sz), f); poe(cam, "lens", lente, f); cam.dof.focus_distance = max(.2, L - .15); cam.dof.keyframe_insert("focus_distance", frame=f); cam.dof.aperture_fstop = ab / 10; cam.dof.keyframe_insert("aperture_fstop", frame=f)
        for i, r in enumerate(RAIZ):
            on = i in E["prod"] and not apaga; [vis(o, on, f) for o in PECA[i]]
            for o in CLARAO.get(i, []):
                vis(o, on, f)
                if on: lg = Vector(E["prod"][i][0]); h = PRODS[i][1]; g = math.radians(az); poe(o, "location", lg + Vector((-math.sin(g) * -h * .9 * -1, math.cos(g) * h * .9, h * .42)), f); poe(o, "rotation_euler", (0, 0, g), f)
            if on: lg, g = E["prod"][i]; poe(r, "location", lg, f); poe(r, "rotation_euler", (0, 0, math.radians(g)), f)
            c, lado = E["corte"].get(i, (-50, 1))
            if antes.get(f"k{i}") != (c, lado):
                antes[f"k{i}"] = (c, lado)
                for sc, sl in CORTES[i]: sc.default_value, sl.default_value = c, lado; sc.keyframe_insert("default_value", frame=f); sl.keyframe_insert("default_value", frame=f)
        vis(ANEL, E["anel"] is not None and not apaga, f)
        if E["anel"] is not None: poe(ANEL, "location", (0, 0, E["anel"]), f)
        k = E["abre"]; vi, li, go, ta, *ar = PECA[FRASCO]                                                # perfume: tampa sobe girando, gola atrás, rótulo sai para a frente
        for o, d, g in ((ta, (0, 0, .60 * k), 230 * k), (go, (0, 0, .33 * k), -160 * k), (li, (0, 0, .0), 0), *[(x, (0, -.09 * k, 0), 0) for x in ar]): poe(o, "location", base[o.name] + Vector(d), f); poe(o, "rotation_euler", (0, 0, math.radians(g)), f)
        o = PECA[POTE][1]; poe(o, "location", base[o.name] + Vector((0, 0, .30 * E["tampa"])), f); poe(o, "rotation_euler", (0, 0, math.radians(200 * E["tampa"])), f)
        v = E["pinga"]
        for o, a_, z0, vel, sobe, est in PINGOS:
            vis(o, v is not None and not apaga, f)
            if v is None: continue
            s = v * 60 / BPM; an = .30 * (1 - math.exp(-s * 11)) + .055 * s; rad = .275 + vel * an; zz = z0 + sobe * an - .10 * s * s; poe(o, "location", (math.cos(a_) * rad, math.sin(a_) * rad, max(.012, zz)), f); e_ = cl(s * 14) * (1 - mv(v, 4.0, 5.1)); poe(o, "scale", (e_, e_, e_ * est), f)
        poe(LUZES, "scale", (E["larga"],) * 3, f); fo = E["larga"] ** 2 * (1 + E["soco"])
        for l, en in LZ:
            if l is VARRE: x = E["varre"]; l.location = (x or 0, -1.5, .55); l.keyframe_insert("location", frame=f); l.data.energy = 0 if x is None else en * max(0, 1 - (abs(x) / 2.7) ** 4) * E["larga"] ** 2
            else: l.data.energy = 0 if apaga else en * fo
            l.data.keyframe_insert("energy", frame=f)
    for ac in bpy.data.actions:
        for fc in getattr(ac, "fcurves", []):
            for kp in fc.keyframe_points: kp.interpolation = "CONSTANT" if "hide" in fc.data_path or "nodes[" in fc.data_path else "LINEAR"      # o corte do anel não pode deslizar entre uma cena e outra
    return T
