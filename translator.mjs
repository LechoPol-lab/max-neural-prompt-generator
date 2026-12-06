import { execFile } from "node:child_process";
import { access, mkdir, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { env, pipeline } from "@huggingface/transformers";

const model = "Xenova/opus-mt-ru-en";
const revision = "afe8c6c";
const modelPath = `${model}/${revision}`;
env.localModelPath = fileURLToPath(new URL("./.model-cache/", import.meta.url));
env.cacheDir = env.localModelPath;
env.allowRemoteModels = false;

let translator;

export async function translateRussian(idea) {
  translator ??= pipeline("translation", modelPath, {
    device: "cpu",
    dtype: "q8",
  }).catch((error) => {
    translator = undefined;
    throw error;
  });
  const translate = await translator;
  const [{ translation_text }] = await translate(idea, { max_new_tokens: 512, num_beams: 4 });
  return translation_text.trim();
}

if (process.argv.includes("--download")) {
  const curl = promisify(execFile);
  const files = [
    "config.json",
    "generation_config.json",
    "tokenizer.json",
    "tokenizer_config.json",
    "onnx/encoder_model_quantized.onnx",
    "onnx/decoder_model_merged_quantized.onnx",
  ];
  await Promise.all(files.map(async (file) => {
    const target = join(env.localModelPath, modelPath, file);
    if (await access(target).then(() => true, () => false)) return;
    await mkdir(dirname(target), { recursive: true });
    const temporary = `${target}.${process.pid}.download`;
    try {
      await curl("curl", [
        "--fail", "--silent", "--show-error", "--location", "--retry", "2",
        "--max-time", "120", "--output", temporary,
        `https://huggingface.co/${model}/resolve/${revision}/${file}`,
      ]);
      await rename(temporary, target);
    } finally {
      await rm(temporary, { force: true });
    }
  }));
  console.log(await translateRussian("Маяк над скалами в сумерках"));
}
