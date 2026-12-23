# Que pedaço da música toca em cada cena. Regra: PESO da faixa só onde a imagem tem golpe; cena de leitura fica com a parte leve;
# a parte mais conhecida vem logo antes do momento grande. Preencha com o mapa que o motor/musica.py mostrou.
FAIXA, BPM_FAIXA, FASE = "musica/demo.wav", 160, 0.0
REFERENCIA = (28, 44)                                   # trecho do filme (em u) usado para acertar o volume geral
FALAS = []                                              # [[93.9, "assets/fala.mp3", .32]]  tempo u, arquivo, quanto a música abaixa
def montar(m):
    m.cola(0, 24, 14.6, 1.6, .001, .06)                 # abertura; a batida entra no 8, com a segunda frase
    m.cola(16, 176, 11, 1.25, .25, .25, grave=1400, extra=.3)   # só o ambiente: a linha vibra com ele
    m.cola(28, 64, 16)                                  # PESO: o mascote chega
    m.cola(44, 32, 32, 1.25)                            # batida leve: agenda e pontos (leitura)
    m.cola(76, 104, 12, 1.04)                           # PESO: alerta vermelho
    m.cola(88, 0, 20, 1.9, .05, .02)                    # abertura sem voz, para caber a fala
    m.cola(108, 224, 16, 1.15, .02)                     # a parte mais conhecida, na ficha e no "Aprovar"
    m.cola(124, 304, 47.9, 1.06)                        # o drop mais pesado na palavra gigante
    m.cola(172, 312, 6.6, 1.04, .002, .05); m.cola(180, 328, 4, 1.04, .002)
    m.golpe_final(184, 312)
    for a, passo, vezes in ((42, .5, 4), (87, .25, 4), (138, .5, 4), (146.5, .25, 6), (154, .5, 3), (170, .5, 2), (171, .25, 2), (178, .2, 3)): m.repique(a, passo, vezes)
    for a, z in ((27.3, 27.98), (75.4, 75.97), (123.72, 123.97), (155.5, 155.97), (171.5, 171.97), (178.62, 179.97)): m.silencio(a, z)
