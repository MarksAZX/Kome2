export interface USDAFood {
  fdcId: number | string;
  description: string;
  foodNutrients: {
    nutrientId?: number;
    nutrientNumber?: string;
    nutrientName: string;
    value: number;
    unitName?: string;
  }[];
}

export const COMMON_FOODS: USDAFood[] = [
  {
    fdcId: -1, description: "Ovo (Unidade média 50g)",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 143 },
      { nutrientId: 1003, nutrientName: "Protein", value: 12.6 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 0.7 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 9.5 }
    ]
  },
  {
    fdcId: -2, description: "Arroz Branco Cozido",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 130 },
      { nutrientId: 1003, nutrientName: "Protein", value: 2.7 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 28 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.3 }
    ]
  },
  {
    fdcId: -3, description: "Feijão Carioca Cozido",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 76 },
      { nutrientId: 1003, nutrientName: "Protein", value: 4.8 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 13.6 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.5 }
    ]
  },
  {
    fdcId: -4, description: "Peito de Frango Grelhado",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 165 },
      { nutrientId: 1003, nutrientName: "Protein", value: 31 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 0 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 3.6 }
    ]
  },
  {
    fdcId: -5, description: "Banana Prata",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 98 },
      { nutrientId: 1003, nutrientName: "Protein", value: 1.3 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 26 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.1 }
    ]
  },
  {
    fdcId: -6, description: "Aveia em Flocos",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 394 },
      { nutrientId: 1003, nutrientName: "Protein", value: 13.9 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 66 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 8.5 }
    ]
  },
  {
    fdcId: -7, description: "Leite Integral",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 62 },
      { nutrientId: 1003, nutrientName: "Protein", value: 3.2 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 4.8 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 3.3 }
    ]
  },
  {
    fdcId: -8, description: "Pão Francês",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 300 },
      { nutrientId: 1003, nutrientName: "Protein", value: 8 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 58.6 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 3.1 }
    ]
  },
  {
    fdcId: -9, description: "Batata Doce Cozida",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 86 },
      { nutrientId: 1003, nutrientName: "Protein", value: 1.6 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 20 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.1 }
    ]
  },
  {
    fdcId: -10, description: "Maçã",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 52 },
      { nutrientId: 1003, nutrientName: "Protein", value: 0.3 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 13.8 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.2 }
    ]
  },
  {
    fdcId: -11, description: "Whey Protein Concentrado",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 400 },
      { nutrientId: 1003, nutrientName: "Protein", value: 80 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 10 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 5 }
    ]
  },
  {
    fdcId: -12, description: "Carne Moída (Patinho)",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 133 },
      { nutrientId: 1003, nutrientName: "Protein", value: 21 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 0 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 4.5 }
    ]
  },
  {
    fdcId: -13, description: "Macarrão Cozido",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 157 },
      { nutrientId: 1003, nutrientName: "Protein", value: 5.8 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 30.8 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.9 }
    ]
  },
  {
    fdcId: -14, description: "Azeite de Oliva",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 884 },
      { nutrientId: 1003, nutrientName: "Protein", value: 0 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 0 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 100 }
    ]
  },
  {
    fdcId: -15, description: "Pão de Forma Integral",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 252 },
      { nutrientId: 1003, nutrientName: "Protein", value: 12 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 42 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 4 }
    ]
  },
  {
    fdcId: -16, description: "Iogurte Natural Integral",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 61 },
      { nutrientId: 1003, nutrientName: "Protein", value: 3.5 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 4.7 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 3.3 }
    ]
  },
  {
    fdcId: -17, description: "Queijo Mussarela",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 300 },
      { nutrientId: 1003, nutrientName: "Protein", value: 22 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 2.2 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 22 }
    ]
  },
  {
    fdcId: -18, description: "Tapioca (Goma hidratada)",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 244 },
      { nutrientId: 1003, nutrientName: "Protein", value: 0 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 59 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0 }
    ]
  },
  {
    fdcId: -19, description: "Peixe Tilápia Grelhada",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 128 },
      { nutrientId: 1003, nutrientName: "Protein", value: 26 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 0 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 2.7 }
    ]
  },
  {
    fdcId: -20, description: "Brócolis Cozido",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 35 },
      { nutrientId: 1003, nutrientName: "Protein", value: 2.4 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 7.2 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.4 }
    ]
  },
  {
    fdcId: -21, description: "Arroz Integral Cozido",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 111 },
      { nutrientId: 1003, nutrientName: "Protein", value: 2.6 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 23 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.9 }
    ]
  },
  {
    fdcId: -22, description: "Feijão Preto Cozido",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 77 },
      { nutrientId: 1003, nutrientName: "Protein", value: 4.5 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 14 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.5 }
    ]
  },
  {
    fdcId: -23, description: "Laranja Pera",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 37 },
      { nutrientId: 1003, nutrientName: "Protein", value: 1 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 8.9 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.1 }
    ]
  },
  {
    fdcId: -24, description: "Pão de Queijo",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 273 },
      { nutrientId: 1003, nutrientName: "Protein", value: 5.1 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 34.2 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 12.4 }
    ]
  },
  {
    fdcId: -25, description: "Manga Palmer",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 60 },
      { nutrientId: 1003, nutrientName: "Protein", value: 0.8 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 15 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.4 }
    ]
  },
  {
    fdcId: -26, description: "Abacate",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 160 },
      { nutrientId: 1003, nutrientName: "Protein", value: 2 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 8.5 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 14.7 }
    ]
  },
  {
    fdcId: -27, description: "Cenoura Crua",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 41 },
      { nutrientId: 1003, nutrientName: "Protein", value: 0.9 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 9.6 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.2 }
    ]
  },
  {
    fdcId: -28, description: "Leite Desnatado",
    foodNutrients: [
      { nutrientId: 1008, nutrientName: "Energy", value: 35 },
      { nutrientId: 1003, nutrientName: "Protein", value: 3.4 },
      { nutrientId: 1005, nutrientName: "Carbohydrate", value: 5 },
      { nutrientId: 1004, nutrientName: "Total lipid (fat)", value: 0.1 }
    ]
  }
];
