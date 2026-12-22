# História de uma empresa fictícia em 22 s. Coordenadas: x para a direita, y para cima, câmera olhando de z positivo.
PONTOS, DURACAO, COR = 90000, 22, (1, .985, .96)
mundo = junta(globo(2.0, n=85800).gira("y", 20), *[arco((-3.7, -38.5), d, .35, 1400, QUENTE).gira("y", 20) for d in ((38.7, -9.1), (14.7, -17.5), (-23.5, -46.6))])      # três rotas saindo de Fortaleza
FORMAS = [                                               # (segundo, forma, jeito da passagem, duração): vento, varre, explode, chuva
    (0.0, terreno()),
    (2.6, mundo, "vento", 1.9),
    (7.4, cidade(), "chuva", 2.0),
    (12.2, texto("12.480", 5.0), "varre", 1.7),
    (16.4, texto("NORTE", 5.2), "explode", 1.8),
]
CAMERA = [                                               # (segundo, onde está, para onde olha, abertura do campo em graus)
    (0, (0, 1.7, 8.8), (0, -.6, 0), 42), (2.6, (0, 1.4, 6.6), (0, 0, 0), 40), (7.2, (1.6, .5, 5.6), (0, 0, 0), 40),
    (9.0, (-1.4, .75, 6.4), (0, .55, 0), 42), (12.2, (1.2, .6, 5.6), (0, .5, 0), 42), (13.8, (0, 0, 7.4), (0, 0, 0), 38), (16.4, (.5, .1, 6.9), (0, 0, 0), 38), (22, (0, 0, 7.9), (0, 0, 0), 38)]
LEGENDAS = [(3.9, 7.0, "Começou com um mapa e uma ideia.", .90), (9.4, 12.0, "Virou a rotina de uma cidade.", .90), (14.0, 16.2, "clientes atendidos", .80), (18.6, 21.4, "o seu próximo destino", .80)]
def VIVA(p, t, k):                                       # o que se mexe enquanto a forma está parada na tela
    if k == 0: return p + np.stack([p[:, 0] * 0, np.sin(p[:, 0] * 1.1 + t * 1.3) * np.cos(p[:, 2] * .9 + t) * .16, p[:, 2] * 0], 1)
    if k == 1: a = (t - 2.6) * .16; return p @ np.float32([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]])
    return p + vento(p, t * .8, 1.2) * .006
