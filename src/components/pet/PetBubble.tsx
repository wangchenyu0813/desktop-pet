type PetBubbleProps = {
  text: string;
};

export function PetBubble({ text }: PetBubbleProps) {
  return (
    <div className="pet-bubble no-drag absolute left-5 right-5 top-14 rounded-2xl rounded-bl-sm border border-white/70 bg-white/90 px-4 py-3 text-sm leading-6 text-ink shadow-glass backdrop-blur-xl">
      {text}
    </div>
  );
}
