export const FELT_PET_PROMPT =
  '将这只宠物转化为可爱的 3D 羊毛毡风格形象，保留真实宠物的毛色、耳朵、眼睛、鼻子、体型和神态特征。整体质感像手工针毡玩偶，毛发柔软蓬松，圆润可爱，黑色玻璃眼睛，精致小鼻子，温暖柔和光线，浅色治愈系室内背景，桌面电子宠物形象，超高细节，3D render，cute felted wool pet, soft fluffy texture, handmade needle felt style。';

export type GenerateFeltPetResult = {
  imageUrl: string;
  prompt: string;
};

export async function generateFeltPetImage(imageFile: File, prompt = FELT_PET_PROMPT): Promise<GenerateFeltPetResult> {
  void imageFile;
  await new Promise((resolve) => window.setTimeout(resolve, 3000));

  return {
    imageUrl: './assets/dadan-felt-transparent.png',
    prompt
  };
}
