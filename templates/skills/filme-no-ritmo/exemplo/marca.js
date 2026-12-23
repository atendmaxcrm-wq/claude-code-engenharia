// Tudo que muda de cliente para cliente. Marca do exemplo: fictícia.
window.MARCA = {
  nome: "MYCLINIC",                                   // palavra final, em caixa alta
  curto: "CLIC",                                      // palavra gigante do meio (melhor se for um pedaço do nome)
  montagem: [[0, 0, 1, 1, 1, 0, 0, 1], [0, 0, 1, 1, 1, 1, 1, 1]],   // letras do nome acesas em cada passo do final: CLIC -> CLINIC -> nome inteiro
  frase: "Sua clínica, no controle.",
  site: "www.exemplo.com.br",
  cores: { PRETO: "#05060F", PAPEL: "#F4F5FB", BRANCO: "#FFFFFF", AZUL: "#2537D5", VIVO: "#4257F5", LAV: "#7E89E6", CLARO: "#B4BDFF", VERM: "#F05263", CINZA: "#9AA4B5" },
  rampa: [[0, 20, 10, 112], [.25, 28, 34, 182], [.5, 38, 60, 228], [.72, 70, 98, 252], [.87, 124, 152, 255], [1, 190, 212, 255]],
  // [arquivo, largura, altura]: recortes REAIS das telas do produto. Vazio = desenho provisório (só para testar).
  imagens: {
    rosto: ["", 1120, 862], icone: ["", 400, 400], calendario: ["", 280, 274], whats: ["", 458, 118], mes: ["", 478, 288], faturamento: ["", 322, 130],
    evento: ["", 128, 128], hoje: ["", 254, 146], orcamentos: ["", 340, 272], alerta: ["", 880, 551]
  }
};
if (typeof module !== "undefined") module.exports = window.MARCA;
