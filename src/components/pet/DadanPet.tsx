export type PetMood = 'idle' | 'happy' | 'eating' | 'walk' | 'scooping' | 'hungry' | 'sick' | 'sleep';

type DadanPetProps = {
  mood: PetMood;
};

export function DadanPet({ mood }: DadanPetProps) {
  return (
    <div className={`relative mx-auto w-[230px] origin-bottom animate-bob pet-mood-${mood}`}>
      <div className="pet-halo" />
      <img
        className="pointer-events-none block w-full select-none drop-shadow-pet"
        draggable={false}
        src="./assets/dadan-pet-character.png"
        alt="大单桌宠"
      />
      {mood === 'happy' && <span className="pet-emote">💗</span>}
      {mood === 'eating' && <span className="pet-emote">🍖</span>}
      {mood === 'walk' && <span className="pet-emote">🐾</span>}
      {mood === 'sick' && <span className="pet-emote">🤒</span>}
      {mood === 'sleep' && <span className="pet-emote">💤</span>}
      <div className="mx-auto -mt-6 h-7 w-40 rounded-full bg-slate-400/20 blur-md" />
    </div>
  );
}
