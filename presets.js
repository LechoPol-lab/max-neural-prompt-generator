const styles = {
  photo: {
    look: "Photorealistic editorial photography",
    light: "Soft natural daylight, subtle fill, and grounded contact shadows",
    composition: "Eye-level framing with the subject on a third and clear foreground separation",
    camera: "50 mm lens at f/4, natural perspective and gentle background blur",
    details: "Fine surface texture, natural colors, and realistic reflections",
    motion: "Slow dolly-in with subtle handheld movement at 24 fps",
  },
  cinema: {
    look: "Cinematic film look",
    light: "A motivated key light, warm practical lights, and subtle volumetric haze",
    composition: "Wide anamorphic framing with layered depth and deliberate negative space",
    camera: "40 mm anamorphic lens with shallow depth of field",
    details: "Fine film grain, soft highlight halation, and a restrained color grade",
    motion: "Measured camera push at 24 fps with a gradual focus shift toward the subject",
  },
  anime: {
    look: "Hand-drawn anime with cel shading",
    light: "Bright rim light, saturated colors, and clearly defined shadow shapes",
    composition: "An expressive diagonal framing with a readable silhouette",
    camera: "Virtual 35 mm lens with crisp foreground and background outlines",
    details: "Clean linework, layered painted backgrounds, and expressive accents",
    motion: "A short lateral pan with layered parallax and animation on twos",
  },
  "3d": {
    look: "Stylized 3D render",
    light: "Three-point studio lighting with a soft key and cool rim light",
    composition: "A centered subject with strong silhouette and clean depth cues",
    camera: "Virtual 70 mm lens at f/8, with sharp focus across the subject",
    details: "Beveled edges, material-specific roughness, and ray-traced reflections",
    motion: "A smooth partial orbit at 30 fps with a gentle start and stop",
  },
};

const russianPhrases = new Map([
  ["кот на крыше", "a cat on a rooftop"],
  ["кошка на крыше", "a cat on a rooftop"],
  ["собака в лесу", "a dog in a forest"],
  ["девушка под дождем", "a young woman in the rain"],
  ["машина едет по ночному городу", "a car driving through a city at night"],
  ["космонавт на луне", "an astronaut on the Moon"],
  ["замок в тумане", "a castle in the mist"],
  ["закат над морем", "a sunset over the sea"],
]);
